export const fetchHtml = async (url: string) => {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }

    return await response.text();
};

export const fetchHtmlWithUrl = async (url: string) => {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }

    return {
        html: await response.text(),
        finalUrl: response.url,
    };
};
