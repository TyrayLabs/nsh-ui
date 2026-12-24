// 展示页用的示例图片：画出来的风景和人像，不用联网。
const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">${body}</svg>`)}`;

export const landscape = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3cf"/><stop offset="1" stop-color="#f3dcc0"/></linearGradient></defs><rect width="480" height="270" fill="url(#s)"/><circle cx="350" cy="92" r="26" fill="#fff4dc"/><path d="M0 190 90 110l70 60 90-96 110 100 60-44 60 50v90H0z" fill="#6f8797"/><path d="M0 226 120 168l90 44 110-54 160 72v40H0z" fill="#3f5561"/>',
);

export const portrait = (tone: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="${tone}"/><circle cx="40" cy="31" r="14" fill="#fff" fill-opacity=".85"/><path d="M12 80c0-18 12-28 28-28s28 10 28 28z" fill="#fff" fill-opacity=".85"/></svg>`)}`;
