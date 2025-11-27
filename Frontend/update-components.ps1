# Script to update page components to use React Router hooks

Write-Host "Starting component updates..." -ForegroundColor Green

# Update LoginPage.tsx
Write-Host "Updating LoginPage.tsx..."
$content = Get-Content "src\pages\LoginPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useState\s*\}\s*from\s*'react';", "import React, { useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface LoginPageProps.*?\}\s*\n", ""
$content = $content -replace "const LoginPage: React\.FC<LoginPageProps> = \(\{ navigate \}\)", "const LoginPage: React.FC = ()"
$content = $content -replace "(const LoginPage.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\LoginPage.tsx" -Value $content -NoNewline

# Update RegisterPage.tsx
Write-Host "Updating RegisterPage.tsx..."
$content = Get-Content "src\pages\RegisterPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useState\s*\}\s*from\s*'react';", "import React, { useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface RegisterPageProps.*?\}\s*\n", ""
$content = $content -replace "const RegisterPage: React\.FC<RegisterPageProps> = \(\{ navigate \}\)", "const RegisterPage: React.FC = ()"
$content = $content -replace "(const RegisterPage.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\RegisterPage.tsx" -Value $content -NoNewline

# Update BookingPage.tsx
Write-Host "Updating BookingPage.tsx..."
$content = Get-Content "src\pages\BookingPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useState,\s*useEffect\s*\}\s*from\s*'react';", "import React, { useState, useEffect } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface BookingPageProps.*?\}\s*\n", ""
$content = $content -replace "const BookingPage: React\.FC<BookingPageProps> = \(\{ navigate,\s*user \}\)", "const BookingPage: React.FC = ()"
$content = $content -replace "(const BookingPage.*?\n)", "`$1  const navigate = useNavigate();`n  const user = { name: '', email: '', avatarUrl: '', isLoggedIn: true };`n"
Set-Content "src\pages\BookingPage.tsx" -Value $content -NoNewline

# Update BrowseGroundsPage.tsx
Write-Host "Updating BrowseGroundsPage.tsx..."
$content = Get-Content "src\pages\BrowseGroundsPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useState,\s*useEffect\s*\}\s*from\s*'react';", "import React, { useState, useEffect } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface BrowseGroundsPageProps.*?\}\s*\n", ""
$content = $content -replace "const BrowseGroundsPage: React\.FC<BrowseGroundsPageProps> = \(\{ navigate,\s*user \}\)", "const BrowseGroundsPage: React.FC = ()"
$content = $content -replace "(const BrowseGroundsPage.*?\n)", "`$1  const navigate = useNavigate();`n  const user = { name: '', email: '', avatarUrl: '', isLoggedIn: true };`n"
Set-Content "src\pages\BrowseGroundsPage.tsx" -Value $content -NoNewline

# Update HistoryPage.tsx
Write-Host "Updating HistoryPage.tsx..."
$content = Get-Content "src\pages\HistoryPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useState,\s*useEffect\s*\}\s*from\s*'react';", "import React, { useState, useEffect } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface HistoryPageProps.*?\}\s*\n", ""
$content = $content -replace "const HistoryPage: React\.FC<HistoryPageProps> = \(\{ navigate,\s*user \}\)", "const HistoryPage: React.FC = ()"
$content = $content -replace "(const HistoryPage.*?\n)", "`$1  const navigate = useNavigate();`n  const user = { name: '', email: '', avatarUrl: '' };`n"
Set-Content "src\pages\HistoryPage.tsx" -Value $content -NoNewline

# Update ProfilePage.tsx
Write-Host "Updating ProfilePage.tsx..."
$content = Get-Content "src\pages\ProfilePage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useState\s*\}\s*from\s*'react';", "import React, { useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface ProfilePageProps.*?\}\s*\n", ""
$content = $content -replace "const ProfilePage: React\.FC<ProfilePageProps> = \(\{ navigate,\s*user,\s*onUpdateUser \}\)", "const ProfilePage: React.FC = ()"
$content = $content -replace "(const ProfilePage.*?\n)", "`$1  const navigate = useNavigate();`n  const user = { name: '', email: '', avatarUrl: '' };`n"
Set-Content "src\pages\ProfilePage.tsx" -Value $content -NoNewline

# Update Admin Pages
Write-Host "Updating Admin Dashboard..."
$content = Get-Content "src\pages\admin\AdminDashboard.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useEffect,\s*useState\s*\}\s*from\s*'react';", "import React, { useEffect, useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface AdminDashboardProps.*?\}\s*\n", ""
$content = $content -replace "const AdminDashboard: React\.FC<AdminDashboardProps> = \(\{ navigate \}\)", "const AdminDashboard: React.FC = ()"
$content = $content -replace "(const AdminDashboard.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\admin\AdminDashboard.tsx" -Value $content -NoNewline

Write-Host "Updating AdminUsersPage..."
$content = Get-Content "src\pages\admin\AdminUsersPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useEffect,\s*useState\s*\}\s*from\s*'react';", "import React, { useEffect, useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface AdminUsersPageProps.*?\}\s*\n", ""
$content = $content -replace "const AdminUsersPage: React\.FC<AdminUsersPageProps> = \(\{ navigate \}\)", "const AdminUsersPage: React.FC = ()"
$content = $content -replace "(const AdminUsersPage.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\admin\AdminUsersPage.tsx" -Value $content -NoNewline

Write-Host "Updating AdminFacilitiesPage..."
$content = Get-Content "src\pages\admin\AdminFacilitiesPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useEffect,\s*useState\s*\}\s*from\s*'react';", "import React, { useEffect, useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface AdminFacilitiesPageProps.*?\}\s*\n", ""
$content = $content -replace "const AdminFacilitiesPage: React\.FC<AdminFacilitiesPageProps> = \(\{ navigate \}\)", "const AdminFacilitiesPage: React.FC = ()"
$content = $content -replace "(const AdminFacilitiesPage.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\admin\AdminFacilitiesPage.tsx" -Value $content -NoNewline

Write-Host "Updating AdminBookingsPage..."
$content = Get-Content "src\pages\admin\AdminBookingsPage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useEffect,\s*useState\s*\}\s*from\s*'react';", "import React, { useEffect, useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface AdminBookingsPageProps.*?\}\s*\n", ""
$content = $content -replace "const AdminBookingsPage: React\.FC<AdminBookingsPageProps> = \(\{ navigate \}\)", "const AdminBookingsPage: React.FC = ()"
$content = $content -replace "(const AdminBookingsPage.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\admin\AdminBookingsPage.tsx" -Value $content -NoNewline

Write-Host "Updating AdminMaintenancePage..."
$content = Get-Content "src\pages\admin\AdminMaintenancePage.tsx" -Raw
$content = $content -replace "import React,\s*\{\s*useEffect,\s*useState\s*\}\s*from\s*'react';", "import React, { useEffect, useState } from 'react';`nimport { useNavigate } from 'react-router-dom';"
$content = $content -replace "(?s)interface AdminMaintenancePageProps.*?\}\s*\n", ""
$content = $content -replace "const AdminMaintenancePage: React\.FC<AdminMaintenancePageProps> = \(\{ navigate \}\)", "const AdminMaintenancePage: React.FC = ()"
$content = $content -replace "(const AdminMaintenancePage.*?\n)", "`$1  const navigate = useNavigate();`n"
Set-Content "src\pages\admin\AdminMaintenancePage.tsx" -Value $content -NoNewline

Write-Host "`nAll components updated successfully!" -ForegroundColor Green
