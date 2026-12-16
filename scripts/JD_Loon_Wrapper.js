// 京东脚本 Loon 兼容包装器
// 补齐圈X 专有接口（$task.fetch / $prefs / $notify），再加载 xiaotaiye88 的远程任务脚本执行。
// 用法：cron "..." script-path=<本文件>, argument=<脚本文件名，如 jd_ttgd.qx.js>
(function () {
  var file = (typeof $argument === "string" && $argument) ? $argument : "";
  if (!file) { console.log("[JD-Loon] 缺少 argument 脚本文件名"); $done(); return; }

  if (typeof $task === "undefined") {
    globalThis.$task = {
      fetch: function (opts) {
        return new Promise(function (resolve, reject) {
          var method = (opts.method || "GET").toLowerCase();
          var params = { url: opts.url, headers: opts.headers || {}, timeout: opts.timeout || 30 };
          if (opts.body !== undefined) params.body = opts.body;
          var fn = $httpClient[method] || $httpClient.get;
          fn(params, function (err, resp, data) {
            if (err) { reject(err); return; }
            resolve({ statusCode: resp.status, headers: resp.headers || {}, body: data || "" });
          });
        });
      }
    };
  }
  if (typeof $prefs === "undefined") {
    globalThis.$prefs = {
      valueForKey: function (k) { var v = $persistentStore.read(k); return v == null ? null : v; },
      setValueForKey: function (v, k) { return $persistentStore.write(String(v), k); },
      removeValueForKey: function (k) { return $persistentStore.write("", k); }
    };
  }
  if (typeof $notify === "undefined") {
    globalThis.$notify = function (t, s, b) { $notification.post(t || "", s || "", b || ""); };
  }

  var url = "https://raw.githubusercontent.com/xiaotaiye88/qx-jd-scripts/master/scripts/" + file;
  $httpClient.get({ url: url, timeout: 30 }, function (err, resp, data) {
    if (err || !data) { console.log("[JD-Loon] 拉取脚本失败: " + file + " " + (err || "")); $done(); return; }
    try { eval(data); } catch (e) { console.log("[JD-Loon] 执行出错: " + e); $done(); }
  });
})();
