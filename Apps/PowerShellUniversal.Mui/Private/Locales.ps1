$Script:MUILocales = @(
    'amET', 'arEG', 'arSA', 'arSD', 'azAZ', 'beBY', 'bgBG', 'bnBD', 'caES', 'csCZ', 'daDK', 'deDE', 'elGR', 'enUS', 'esES',
    'etEE', 'faIR', 'fiFI', 'frFR', 'heIL', 'hiIN', 'hrHR', 'huHU', 'hyAM', 'idID', 'isIS', 'itIT', 'jaJP', 'khKH', 'kkKZ',
    'koKR', 'kuCKB', 'kuLatn', 'mkMK', 'msMS', 'myMY', 'nbNO', 'neNP', 'nlNL', 'nnNO', 'plPL', 'psAF', 'ptBR', 'ptPT', 'roRO',
    'ruRU', 'siLK', 'skSK', 'srRS', 'svSE', 'thTH', 'tlTL', 'trTR', 'ukUA', 'urPK', 'uzUZ', 'viVN', 'zhCN', 'zhHK', 'zhTW'
)

function Resolve-MUILocale {
    <#
    .SYNOPSIS
    Returns the exact name of a Material UI locale, such as deDE, from a name in any case.
    #>
    param(
        [AllowEmptyString()]
        [string]$Locale
    )

    if ([string]::IsNullOrWhiteSpace($Locale)) {
        return $null
    }

    $Name = $Locale.Replace('-', '').Replace('_', '')
    foreach ($Candidate in $Script:MUILocales) {
        if ($Candidate -eq $Name) {
            return $Candidate
        }
    }

    throw "'$Locale' is not a Material UI locale. Use one of: $($Script:MUILocales -join ', ')."
}
