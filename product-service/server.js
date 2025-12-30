const app = require("./app");

const PORT = 4002;

app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});
