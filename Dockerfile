# Bước 1: Sử dụng Nginx bản nhẹ nhất làm nền
FROM nginx:alpine

# Bước 2: Xóa các file mặc định của Nginx
RUN rm -rf /usr/share/nginx/html/*

# Bước 3: Copy toàn bộ code của bạn vào thư mục chạy của Nginx
# Lưu ý: Chúng ta copy file index.html và thư mục assets
COPY index.html /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

# Bước 4: Mở cổng 80 để truy cập web
EXPOSE 80

# Bước 5: Chạy Nginx
CMD ["nginx", "-g", "daemon off;"]