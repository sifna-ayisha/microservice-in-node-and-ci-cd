const router = require("express").Router();
const c = require("../controllers/ordercontroller");

router.post("/", c.create);
router.get("/", c.list);

module.exports = router;
