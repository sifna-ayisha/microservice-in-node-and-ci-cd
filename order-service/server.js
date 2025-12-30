const app = require("./app");

const PORT = 4003;

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});
