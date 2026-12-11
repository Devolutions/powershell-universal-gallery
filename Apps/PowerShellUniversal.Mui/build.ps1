param(
    $Configuration = "Release",
    [switch]$ForceInstall
)

Push-Location "$PSScriptRoot"
try {
    & {
        $ErrorActionPreference = 'Stop'

        $lockFilePath = Join-Path $PSScriptRoot 'package-lock.json'

        function Get-DependencyHash {
            $dependencyFiles = @(Join-Path $PSScriptRoot 'package.json')
            if (Test-Path $lockFilePath) {
                $dependencyFiles += $lockFilePath
            }

            ($dependencyFiles | ForEach-Object { (Get-FileHash $_ -Algorithm SHA256).Hash }) -join '|'
        }

        $dependencyHash = Get-DependencyHash
        $nodeModulesPath = Join-Path $PSScriptRoot 'node_modules'
        $stampPath = Join-Path $nodeModulesPath '.dependency-hash'
        $installedHash = if (Test-Path $stampPath) { Get-Content $stampPath -Raw } else { $null }

        $needsInstall = $ForceInstall -or -not (Test-Path $nodeModulesPath) -or ($installedHash -ne $dependencyHash)

        if ($needsInstall) {
            if (Test-Path $lockFilePath) {
                npm ci --registry https://registry.npmjs.org --legacy-peer-deps

                if ($LASTEXITCODE -ne 0) {
                    npm install --registry https://registry.npmjs.org --legacy-peer-deps
                }
            }
            else {
                npm install --registry https://registry.npmjs.org --legacy-peer-deps
            }

            if ($LASTEXITCODE -ne 0) {
                throw "npm dependency restore failed."
            }

            Set-Content -Path $stampPath -Value (Get-DependencyHash) -NoNewline
        }

        $mode = if ($Configuration -eq "Release") { 'production' } else { 'development' }
        node --max_old_space_size=4096 ./node_modules/vite/bin/vite.js build --mode $mode

        if ($LASTEXITCODE -ne 0) {
            throw "PowerShellUniversal.Mui vite build failed."
        }

        # The output folder is the shipped module: manifest, single-file root module, data, docs app and client.
        $outputPath = Join-Path $PSScriptRoot 'output'
        foreach ($folder in @('Data', 'Docs')) {
            $target = Join-Path $outputPath $folder
            if (Test-Path $target) {
                Remove-Item $target -Recurse -Force
            }

            Copy-Item -Path (Join-Path $PSScriptRoot $folder) -Destination $target -Recurse
        }

        Copy-Item -Path (Join-Path $PSScriptRoot 'PowerShellUniversal.Mui.psd1') -Destination $outputPath -Force

        $sources = Get-ChildItem -Path (Join-Path $PSScriptRoot 'Private'), (Join-Path $PSScriptRoot 'Public') -Filter '*.ps1' -Recurse |
            Sort-Object FullName |
            ForEach-Object { Get-Content -Path $_.FullName -Raw }

        $rootModule = Get-Content -Path (Join-Path $PSScriptRoot 'PowerShellUniversal.Mui.psm1') -Raw
        $pattern = '(?s)#region Sources.*?#endregion'
        if ($rootModule -notmatch $pattern) {
            throw "PowerShellUniversal.Mui.psm1 is missing its Sources region."
        }

        $combined = [regex]::Replace($rootModule, $pattern, { param($match) $sources -join [Environment]::NewLine })
        $utf8 = New-Object System.Text.UTF8Encoding $true
        [System.IO.File]::WriteAllText((Join-Path $outputPath 'PowerShellUniversal.Mui.psm1'), $combined, $utf8)
    }
}
finally {
    Pop-Location
}
