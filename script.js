
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const form = document.querySelector("form");

const amountInput = document.querySelector("#text");

const fromSelect = document.querySelector(".from select");
const toSelect = document.querySelector(".to select");

const fromFlag = document.querySelector(".from img");
const toFlag = document.querySelector(".to img");

const message = document.querySelector(".message p");

const submitButton = form.querySelector("button");


// ==========================================
// 2. GET SUPPORTED CURRENCY CODES
// ==========================================

const supportedCurrencies = new Set(
    Intl.supportedValuesOf("currency")
);


// ==========================================
// 3. LOAD ALL AVAILABLE CURRENCIES
// ==========================================

async function loadCurrencies() {

    let response = await fetch(
        "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies.json"
    );

    let currencies = await response.json();


    // Add currencies to both dropdowns

    addCurrencies(fromSelect, "USD", currencies);

    addCurrencies(toSelect, "PKR", currencies);


    // Update initial flags

    updateFlag(fromSelect, fromFlag);

    updateFlag(toSelect, toFlag);

}


// ==========================================
// 4. ADD CURRENCIES TO DROPDOWN
// ==========================================

function addCurrencies(select, defaultCurrency, currencies) {

    select.innerHTML = "";

    for (let code in currencies) {

        const currencyCode = code.toUpperCase();

        // Check if JavaScript supports this currency

        const isSupported = supportedCurrencies.has(currencyCode);

        // Check if a flag is available

        const hasFlag = countryList[currencyCode];


        // Skip unsupported currencies and currencies
        // without an available flag

        if (!isSupported || !hasFlag) {
            continue;
        }


        let option = document.createElement("option");

        option.value = currencyCode;

        option.textContent =
            `${currencies[code]} (${currencyCode})`;

        select.append(option);

    }


    // Set default currency

    select.value = defaultCurrency;


    // Initialize searchable dropdown

    new Choices(select, {

        searchEnabled: true,

        searchPlaceholderValue: "Search currency...",

        itemSelectText: "",

        shouldSort: true,

        searchResultLimit: 10,

        position: "bottom",

        allowHTML: false

    });

}


// ==========================================
// 5. GET CURRENCY CODE
// ==========================================

function getCurrencyCode(select) {

    return select.value.toUpperCase();

}


// ==========================================
// 6. UPDATE COUNTRY FLAGS
// ==========================================

function updateFlag(select, image) {

    const currencyCode = getCurrencyCode(select);

    const countryCode = countryList[currencyCode];


    if (countryCode) {

        image.src =
            `https://flagsapi.com/${countryCode}/flat/64.png`;

        image.alt = `${currencyCode} flag`;

        image.style.visibility = "visible";

    } else {

        image.style.visibility = "hidden";

        image.alt = "Flag unavailable";

    }

}


// ==========================================
// 7. CHANGE FLAGS WHEN CURRENCY CHANGES
// ==========================================

fromSelect.addEventListener("change", () => {

    updateFlag(fromSelect, fromFlag);

});


toSelect.addEventListener("change", () => {

    updateFlag(toSelect, toFlag);

});


// ==========================================
// 8. CONVERT CURRENCY
// ==========================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();


    // Get amount

    const amount = Number(amountInput.value.trim());


    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount < 0
    ) {

        message.textContent = "Enter a valid amount.";

        amountInput.focus();

        return;

    }


    // Get selected currencies

    const fromCurrency = getCurrencyCode(fromSelect);

    const toCurrency = getCurrencyCode(toSelect);


    // Disable button

    submitButton.disabled = true;

    submitButton.textContent = "Converting...";


    // Fetch exchange rates

    let response = await fetch(

        `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${fromCurrency.toLowerCase()}.json`

    );


    if (!response.ok) {

        submitButton.disabled = false;

        submitButton.textContent = "Get Exchange rate";

        message.textContent = "Could not fetch exchange rates.";

        return;

    }


    let data = await response.json();


    // Get selected currency exchange rate

    const rate =
        data[fromCurrency.toLowerCase()]?.[toCurrency.toLowerCase()];


    // Check exchange rate availability

    if (
        typeof rate !== "number" ||
        !Number.isFinite(rate)
    ) {

        message.textContent =
            `Exchange rate unavailable for ${fromCurrency} to ${toCurrency}.`;

        submitButton.disabled = false;

        submitButton.textContent = "Get Exchange rate";

        return;

    }


    // Calculate converted amount

    const convertedAmount = amount * rate;


    // Format original amount

    const formattedAmount = new Intl.NumberFormat(undefined, {

        style: "currency",

        currency: fromCurrency

    }).format(amount);


    // Format converted amount

    const formattedResult = new Intl.NumberFormat(undefined, {

        style: "currency",

        currency: toCurrency

    }).format(convertedAmount);


    // Display result

    message.textContent =
        `${formattedAmount} = ${formattedResult}`;


    // Enable button again

    submitButton.disabled = false;

    submitButton.textContent = "Get Exchange rate";

});


// ==========================================
// 9. ACCESSIBILITY
// ==========================================

message.setAttribute("aria-live", "polite");


// ==========================================
// 10. START APPLICATION
// ==========================================

loadCurrencies();
