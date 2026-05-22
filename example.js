const {
    parseSheet,
} = require("./src");

(async () => {
    const data =
        await parseSheet({
            url:
                "https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit?gid=0#gid=0",
            tabs: [
                "Sheet1",
                "Sheet2",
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