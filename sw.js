// Keeps a complete copy of one version of the app on the phone, for speed and offline use.
// Publishing fills in the version and checksums. That changes this file, so browsers download the new version, and core/app-updater.js switches to it.
const VERSION = '6d43605d7d4d';
const CHECKSUMS = {
 "app.js": "sha256-S8HsyLsyqyzWtejHl0yZR8No0v+oM3boG0OvrmOZgAo=",
 "config.js": "sha256-AlqMMwg6G0/cGsb26gujl6V4upXKrkyjWlTtezOfDNk=",
 "core/api-client.js": "sha256-3Rq6/0nnBSCFF/QsjiJcacUSnGew/ye/HDUvTdBsxz0=",
 "core/app-error.js": "sha256-sXG5NahREFVOZyKgNhn9kwjjOIPkPBo3L1NeG5U09sw=",
 "core/app-updater.js": "sha256-JO7Yn44+/o27PbMo8SYtLcGr9OiX1x3YLFks1nVjWVE=",
 "core/appearance.js": "sha256-yAjCQfwyFjU0mJLk4Ifa043uXMuNdrknwXXuYJCkAAc=",
 "core/connection.js": "sha256-8WTPTca4xjw66qE7oIy/sABDrBN9lAlLKm6+KjPstU4=",
 "core/device-store.js": "sha256-oJyJlthAmhUCe0kvCrNOuk5KolaQ4ToZ0rgEvFNZ1fc=",
 "core/draft-box.js": "sha256-CrRPqw1eQS+U4N/f1lFTBlodsNEtcaz1MEqEt9LxKHo=",
 "core/library.js": "sha256-wo5tOGpmicWH6HMTT2MxEdb2G5ZcFO1VY0cN5H9l9cI=",
 "core/recipe-finder.js": "sha256-2E+NaBYTVNjT+Hzs+44ZYfoFF6LNXKYSXvLYtsxGf+c=",
 "core/router.js": "sha256-bkEJFmlpUXTUXRFpywZ20njVHzI/uOBi0BFOlDCEXDI=",
 "core/session.js": "sha256-+0nffo3dWnwOnNBb8EadWX6/XxFjlmvKOoErZDbgMy0=",
 "icons/icon-180.png": "sha256-fi3TQJbQOO43w/5mgMCVdymx/UqmybVEJVfx6Bnjk4g=",
 "icons/icon-192.png": "sha256-c/5fyaUVcOQkxNT9DNcqplOVM48U1iUKTwn8xOYFnmE=",
 "icons/icon-512.png": "sha256-NvIgn+Z4H7LjQkWTXrHELKRP/2kFIPoG+V2HeE64JYU=",
 "index.html": "sha256-4wNqcxt5vimaN+lQH5Oy2+yEFTPfYPdU/YWF7ySjOtY=",
 "manifest.webmanifest": "sha256-qoifSEGe9VmPP1U/Yewr0hQLH4do4Ks1tF2Qt7tDiuk=",
 "models/recipe-draft.js": "sha256-aHthah4rTPgR45+67eM5/vx3Vu6A7gEIL+yKChecxTc=",
 "models/recipe-text.js": "sha256-eNJAcYE30FAjCEdufANzWQK4lghjQMu8kfzKNm2gIFw=",
 "models/recipe.js": "sha256-A5WOTHBLTPqLNjMViMl5YGQhO7sH/36FGqoqWGzkIOw=",
 "pages/account-page.js": "sha256-w4Duo+3HK3rZzB5KyRD18UUgjktOMNM/Q3O+9tHdMnI=",
 "pages/add-page.js": "sha256-yhi29BZRzDyga4cYYKkPtgac2F24NVDDe7bxuM0pZ/A=",
 "pages/form-page.js": "sha256-N212odDcvkYMhyUyJ0gJT7Om49D7jnXqEEISWgADd88=",
 "pages/history-page.js": "sha256-Nm3negWguiURoLcwG1BZmWIP+Y2jf8PuH/YZmyr9MBM=",
 "pages/home-page.js": "sha256-dPfSUgLwiIWLysHt8cXX92mfi4pvDP81W5TqDdkBiI4=",
 "pages/page.js": "sha256-wXV2c/Std+mraxO/BGAMDlpwJphMT1ExDe7VxfNH9tE=",
 "pages/recipe-page.js": "sha256-5kWo/ncTu36VXMU0FCaw4F473qFer6v/XEtlv8Sevm4=",
 "pages/sign-in-page.js": "sha256-DCy8BvD37VvKGHSlNRJ9pjsjNpWxHVq28lCFvvU0NJI=",
 "styles.css": "sha256-i5S3xXeHdslDSg2Q3Iv6q6FuOCYx7PpMJbEcGzgS89A=",
 "sw.js": "sha256-YUE868dwKhzg5J5ELlrMwAbJs8C6BaSVUgzNBtUTJdQ=",
 "ui/components.js": "sha256-2puyirxohoH1QP3ZXp+fVxWRgX0zDqyZFEG15KqFPfc=",
 "ui/dialogs.js": "sha256-SxeCIHRFRap0vwM/UxIImXIjPN6U45GSyGTKMGvt5zQ=",
 "ui/dom.js": "sha256-gelX8Zz2UYNPD/vbmM+HSoSJnYme7cbTDFwSDwLb++Q=",
 "ui/fit-frozen.js": "sha256-+wNJiPK7SUy4bKMtrsST4CS2cd2nJm5c2amyKL3zPWs=",
 "ui/icons.js": "sha256-ceOxqwoPVh1IP5rH56B+z7DVpDHDEfQYBq4X6xEsbpA=",
 "ui/pasted-note.js": "sha256-v4VdDB2NfI8o3wfPzaUb3+wUsvqbY2AJ02n2xOkK/N0=",
 "ui/photos.js": "sha256-paA9B+5MnwHSIZHNtzKLVE6nCQUey14jbcbUv0QjT8o=",
 "ui/shell.js": "sha256-tYqld3H0jcEFNf6XZgHnGIhDVcFselervip9NUXzAu8="
};
const PREFIX = 'estes-app';
const CACHE = `${PREFIX}-${VERSION}`;
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png',
  'app.js', 'config.js', 'core/api-client.js', 'core/app-error.js', 'core/app-updater.js', 'core/appearance.js', 'core/connection.js',
  'core/device-store.js', 'core/draft-box.js', 'core/library.js', 'core/recipe-finder.js', 'core/router.js',
  'core/session.js', 'models/recipe-draft.js', 'models/recipe-text.js', 'models/recipe.js', 'pages/account-page.js',
  'pages/add-page.js', 'pages/form-page.js', 'pages/history-page.js', 'pages/home-page.js', 'pages/page.js',
  'pages/recipe-page.js', 'pages/sign-in-page.js', 'ui/components.js', 'ui/dialogs.js', 'ui/dom.js', 'ui/fit-frozen.js',
  'ui/icons.js', 'ui/pasted-note.js', 'ui/photos.js', 'ui/shell.js',
];

/** Downloads a file. The checksum makes the browser refuse an older copy, which the website's servers can keep handing out for a few minutes. */
async function download(cache, file) {
  const integrity = CHECKSUMS[file === './' ? 'index.html' : file] || '';
  const res = await fetch(file, { cache: 'no-store', integrity });
  if (!res.ok) throw new Error(`${file} did not download`);
  await cache.put(file, res);
}

/** All or nothing: if any file fails, the phone keeps its current version and tries again later. */
async function saveVersion() {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((file) => download(cache, file)));
}

async function removeOldVersions() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
}

async function savedOrOnline(request) {
  const cache = await caches.open(CACHE);
  return await cache.match(request, { ignoreSearch: true }) || fetch(request);
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(saveVersion());
});
self.addEventListener('activate', (e) => e.waitUntil(removeOldVersions().then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(savedOrOnline(e.request));
});
