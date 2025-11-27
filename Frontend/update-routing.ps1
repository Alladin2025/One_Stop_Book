# Script to update all navigate calls from custom routing to React Router paths

$files = @(
    "src\pages\HomePage.tsx",
    "src\pages\LoginPage.tsx",
    "src\pages\RegisterPage.tsx",
    "src\pages\BookingPage.tsx",
    "src\pages\HistoryPage.tsx",
    "src\pages\ProfilePage.tsx",
    "src\pages\BrowseGroundsPage.tsx",
    "src\pages\admin\AdminDashboard.tsx",
    "src\pages\admin\AdminUsersPage.tsx",
    "src\pages\admin\AdminFacilitiesPage.tsx",
    "src\pages\admin\AdminBookingsPage.tsx",
    "src\pages\admin\AdminMaintenancePage.tsx"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Updating $file..."
        $content = Get-Content $file -Raw
        
        # Replace navigate('page-name') with navigate('/page-name')
        $content = $content -replace "navigate\('([a-z-]+)'\)", "navigate('`/$1')"
        
        # Replace navigate("page-name") with navigate("/page-name")  
        $content = $content -replace 'navigate\("([a-z-]+)"\)', 'navigate("/$1")'
        
        # Save the file
        Set-Content $file -Value $content -NoNewline
        Write-Host "  Updated successfully"
    } else {
        Write-Host "  File not found: $file"
    }
}

Write-Host "`nAll files updated!"
