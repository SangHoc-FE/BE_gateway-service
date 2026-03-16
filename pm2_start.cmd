@echo off
:: Lấy đường dẫn đến thư mục hiện tại
set current_directory="D:\MKVC\code\MES\1.SourceCode\1.BackEnd\gateway-service"
echo %current_directory%
cd /d %current_directory%
:: Chạy lệnh npm start với quyền quản trị
:: powershell -command "Start-Process cmd -ArgumentList '/k cd /d \"%current_directory%\" && npm start' -Verb RunAs"
:: powershell -command "Start-Process cmd -ArgumentList '/k cd /d \"%current_directory%\"' -Verb RunAs"
:: start /B /min powershell -command "Start-Process cmd -ArgumentList '/k cd /d \"%current_directory%\" && npm start' -Verb RunAs -WindowStyle Hidden"
timeout /t 5
powershell -command "Start-Process cmd -ArgumentList '/k cd /d \"%current_directory%\" && pm2 start' -Verb RunAs"
