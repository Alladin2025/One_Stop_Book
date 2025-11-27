# Update AdminLayout calls to remove navigate prop

$adminFiles = @(
    "src\pages\admin\AdminDashboard.tsx",
    "src\pages\admin\AdminUsersPage.tsx",
    "src\pages\admin\AdminFacilitiesPage.tsx",
    "src\pages\admin\AdminBookingsPage.tsx",
    "src\pages\admin\AdminMaintenancePage.tsx"
)

foreach ($file in $adminFiles) {
    if (Test-Path $file) {
        Write-Host "Updating $file..."
        $content = Get-Content $file -Raw
        
        # Remove navigate prop from AdminLayout calls (with variations for spacing)
        $content = $content -replace '\s*navigate=\{navigate\}\s*\n', "`n"
        
        # Also update cases where navigate is on the same line
        $content = $content -replace 'navigate=\{navigate\}\s+', ''
        
        # Fix any double newlines
        $content = $content -replace '\n\n\n', "`n`n"
        
        Set-Content $file -Value $content -NoNewline
        Write-Host "  Updated $file"
    }
}

Write-Host "`nAll AdminLayout calls updated!"
