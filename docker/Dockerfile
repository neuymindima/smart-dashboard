FROM nginx:alpine

RUN cat /etc/nginx/nginx.conf

COPY public /usr/share/nginx/html/public
COPY src /usr/share/nginx/html/src

COPY nginx/nginx.conf /etc/nginx/nginx.conf   

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]