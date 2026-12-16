// 京东 Cookie 抓取（Loon 版）
// 打开京东 App 时自动抓 pt_key+pt_pin，存入本机持久化存储 CookiesJD，供领京豆定时脚本读取。
// 只存本机，不外发。
(function () {
  var headers = ($request && $request.headers) || {};
  var cookie = headers["Cookie"] || headers["cookie"] || "";
  var ptKey = (cookie.match(/pt_key=([^;]+)/) || [])[1] || "";
  var ptPin = (cookie.match(/pt_pin=([^;]+)/) || [])[1] || "";
  if (!ptKey || !ptPin) { $done({}); return; }
  var line = "pt_key=" + ptKey + ";pt_pin=" + ptPin + ";";
  var arr = [];
  try { arr = JSON.parse($persistentStore.read("CookiesJD") || "[]"); } catch (e) { arr = []; }
  if (!Array.isArray(arr)) arr = [];
  var hit = false, changed = false;
  for (var i = 0; i < arr.length; i++) {
    var c = (arr[i] && arr[i].cookie) || "";
    if (c.indexOf("pt_pin=" + ptPin + ";") >= 0) {
      if (c !== line) { arr[i].cookie = line; changed = true; }
      hit = true; break;
    }
  }
  if (!hit) { arr.push({ cookie: line }); changed = true; }
  if (changed) {
    $persistentStore.write(JSON.stringify(arr), "CookiesJD");
    $notification.post("京东领京豆", "Cookie 已更新", "账号 " + decodeURIComponent(ptPin) + " 已保存到本机");
  }
  $done({});
})();
