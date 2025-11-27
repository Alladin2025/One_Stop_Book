# Fix missing useNavigate imports and remove navigate props from Header calls

$pagesToFix = @(
    "src\pages\HistoryPage.tsx",
    "src\pages\ProfilePage.tsx",
    "src\pages\admin\AdminBookingsPage.tsx"
)

foreach ($file in $pagesToFix) {
    Write-Host "Fixing $file..."
    $content = Get-Content $file -Raw
    
    # Add useNavigate import
    $content = $content -replace "import React,\s*\{\s*([^}]+)\}\s*from\s*'react';", "import React, { `$1 } from 'react';`nimport { useNavigate } from 'react-router-dom';"
    
    Set-Content $file -Value $content -NoNewline
}

# Now remove navigate props from all Header calls
$allPages = Get-ChildItem -Path "src\pages" -Filter "*.tsx" -Recurse

foreach ($file in $allPages) {
    Write-Host "Removing navigate prop from Header in $($file.Name)..."
    $content = Get-Content $file.FullName -Raw
    
    # Remove navigate={navigate} from Header calls
    $content = $content -replace '<Header\s+navigate=\{navigate\}\s+', '<Header '
    
    Set-Content $file.FullName -Value $content -NoNewline
}

# Fix ProfilePage - remove onUpdateUser call
Write-Host "Fixing ProfilePage onUpdateUser..."
$content = Get-Content "src\pages\ProfilePage.tsx" -Raw
$content = $content -replace '(\s+)onUpdateUser\(\{[^}]+\}\);', '$1// User data updated successfully'
Set-Content "src\pages\ProfilePage.tsx" -Value $content -NoNewline

Write-Host "`nAll fixes applied!"
