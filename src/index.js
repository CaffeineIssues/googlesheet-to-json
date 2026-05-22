const axios = require("axios");

const DEFAULT_OPTIONS = {
    trimHeaders: true,
    camelCaseHeaders: false,
    dropEmptyColumns: true,
    dropEmptyRows: true,
    parseNumbers: true,
    parseDates: true,
    onError: "skip",
};

function extractSheetId(url) {
    const match =
        url.match(
            /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/
        );

    if (!match) {
        throw new Error(
            "Invalid Google Sheet URL"
        );
    }

    return match[1];
}

function parseGoogleResponse(raw) {
    return JSON.parse(
        raw
            .replace(
                "/*O_o*/\ngoogle.visualization.Query.setResponse(",
                ""
            )
            .slice(0, -2)
    );
}

function toCamelCase(str) {
    return str
        .replace(
            /[^a-zA-Z0-9 ]/g,
            ""
        )
        .trim()
        .split(/\s+/)
        .map(
            (
                word,
                index
            ) =>
                index === 0
                    ? word.toLowerCase()
                    : word
                          .charAt(
                              0
                          )
                          .toUpperCase() +
                      word
                          .slice(
                              1
                          )
                          .toLowerCase()
        )
        .join("");
}

function parseValue(
    value,
    options
) {
    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    if (
        typeof value !==
        "string"
    ) {
        return value;
    }

    const trimmed =
        value.trim();

    if (
        options
            .parseNumbers &&
        /^-?\d+(\.\d+)?$/.test(
            trimmed
        )
    ) {
        return Number(
            trimmed
        );
    }

    if (
        options
            .parseDates
    ) {
        const date =
            new Date(
                trimmed
            );

        if (
            !isNaN(
                date
            )
        ) {
            return date;
        }
    }

    return trimmed;
}

async function getSheetNames(
    spreadsheetId
) {
    const url =
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

    const html =
        await axios.get(
            url
        );

    const matches =
        [
            ...html.data.matchAll(
                /"name":"([^"]+)"/g
            ),
        ];

    return [
        ...new Set(
            matches.map(
                (
                    m
                ) =>
                    m[1]
            )
        ),
    ];
}

async function getTabData(
    spreadsheetId,
    tabName,
    options
) {
    const url =
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?sheet=${encodeURIComponent(tabName)}&tqx=out:json`;

    const response =
        await axios.get(
            url
        );

    const json =
        parseGoogleResponse(
            response.data
        );

    const rows =
        json.table
            ?.rows ||
        [];

    if (
        !rows.length
    ) {
        return [];
    }

    let headers =
        (
            rows[0]
                ?.c ||
            []
        ).map(
            (
                cell,
                index
            ) => {
                let value =
                    cell?.v ??
                    `column_${index + 1}`;

                if (
                    options.trimHeaders
                ) {
                    value =
                        String(
                            value
                        ).trim();
                }

                if (
                    options.camelCaseHeaders
                ) {
                    value =
                        toCamelCase(
                            value
                        );
                }

                return value;
            }
        );

    return rows
        .slice(1)
        .map(
            (
                row
            ) => {
                const obj =
                    {};

                headers.forEach(
                    (
                        header,
                        index
                    ) => {
                        const value =
                            parseValue(
                                row
                                    .c?.[
                                    index
                                ]
                                    ?.v,
                                options
                            );

                        if (
                            options.dropEmptyColumns &&
                            value ===
                                ""
                        ) {
                            return;
                        }

                        obj[
                            header
                        ] =
                            value;
                    }
                );

                if (
                    options.dropEmptyRows &&
                    Object.keys(
                        obj
                    )
                        .length ===
                        0
                ) {
                    return null;
                }

                return obj;
            }
        )
        .filter(
            Boolean
        );
}

async function parseSheet({
    url,
    tabs,
    options = {},
}) {
    options = {
        ...DEFAULT_OPTIONS,
        ...options,
    };

    const spreadsheetId =
        extractSheetId(
            url
        );

    if (
        !tabs?.length
    ) {
        tabs =
            await getSheetNames(
                spreadsheetId
            );
    }

    const output =
        {};

    for (const tab of tabs) {
        try {
            output[
                tab
            ] =
                await getTabData(
                    spreadsheetId,
                    tab,
                    options
                );
        } catch (
            error
        ) {
            if (
                options.onError ===
                "throw"
            ) {
                throw error;
            }

            output[
                tab
            ] = [];
        }
    }

    return output;
}

module.exports = {
    parseSheet,
};