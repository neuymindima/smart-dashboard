FROM nginx:alpine

# Копируем конфиг nginx
COPY nginx/nginx.conf /etc/nginx/nginx.conf

# Копируем все файлы приложения
COPY public/ /usr/share/nginx/html/
COPY src/ /usr/share/nginx/html/src/

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
