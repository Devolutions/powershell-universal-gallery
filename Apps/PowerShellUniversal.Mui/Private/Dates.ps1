function ConvertTo-MUIDateInputValue {
    <#
    .SYNOPSIS
    Formats a date as the value of an HTML date, time, datetime-local, month or week input.
    #>
    param(
        [AllowNull()]
        [object]$Value,
        [string]$Type
    )

    if ($null -eq $Value) {
        return $null
    }

    if ($Value -is [System.Management.Automation.PSObject]) {
        $Value = $Value.PSObject.BaseObject
    }

    if ($Value -is [datetimeoffset]) {
        $Value = $Value.DateTime
    }

    if ($Value -isnot [datetime]) {
        return [string]$Value
    }

    $Culture = [System.Globalization.CultureInfo]::InvariantCulture
    switch ($Type) {
        'time' { return $Value.ToString('HH:mm', $Culture) }
        'datetime' { return $Value.ToString('yyyy-MM-ddTHH:mm', $Culture) }
        'month' { return $Value.ToString('yyyy-MM', $Culture) }
        'week' {
            # ISO 8601: the week belongs to the year of its Thursday.
            $DayOfWeek = [int]$Value.DayOfWeek
            if ($DayOfWeek -eq 0) {
                $DayOfWeek = 7
            }
            $Thursday = $Value.Date.AddDays(4 - $DayOfWeek)
            $Week = [Math]::Floor(($Thursday.DayOfYear - 1) / 7) + 1
            return '{0:D4}-W{1:D2}' -f $Thursday.Year, [int]$Week
        }
        default { return $Value.ToString('yyyy-MM-dd', $Culture) }
    }
}
