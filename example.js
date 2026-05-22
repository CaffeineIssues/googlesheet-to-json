const {
    parseSheet,
} = require("bigsheet-to-json");

(async () => {
    const data =
        await parseSheet({
            url:
                "https://docs.google.com/spreadsheets/d/1xAXbkeaN_HxE0KY_jv7yZlv4MyeH_yOupSr7DXbCEVo/edit?usp=sharing",
            tabs: [
                "Sheet1",
            ],
        });

    console.log(
        JSON.stringify(
            data,
            null,
            2
        )
    );
})();