const https = require("https");

function postJson(url, payload) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);

    const data = JSON.stringify(payload);

    const options = {
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(data),
      },
    };

    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ statusCode: res.statusCode, body }));
    });

    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

module.exports = async function (context, mySbMsg) {
  const logicAppUrl = process.env.LOGIC_APP_URL;
  if (!logicAppUrl) throw new Error("Missing LOGIC_APP_URL app setting");

  // (Optional) keep your Cosmos output if you want
  context.bindings.outputDocument = {
    id: "order-" + Date.now(),
    pk: "order",
    status: "processed",
    processedAt: new Date().toISOString(),
  };

  // Call Logic App (notification step)
  const payload = {
    event: "OrderProcessed",
    orderId: context.bindings.outputDocument.id,
    processedAt: context.bindings.outputDocument.processedAt,
  };

  const result = await postJson(logicAppUrl, payload);
  context.log("Logic App call result:", result.statusCode, result.body);
};