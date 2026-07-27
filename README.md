# USSD: Unstructured Supplementary Service Data
a cellular communication protocol that allows mobile phones to interact directly with network servers using short codes (like \(*100\#\)). It powers instant, menu-driven services like checking your airtime balance or executing mobile money transfers

# USSD-IVR_TelecomAPIs
Away from mobile money APIs, USSD/IVR is session-based, stateless-per-request, telco gateway aggregators e.g Africa's Talking, Yo!, or direct telco USSD gateways. Old process from the first (timed-out) command already listening on port 3000, but the actual endpoint responses came through cleanly. 

Full flow works end to end: 
root menu → 
bundle selection → 
PIN confirmation → 
purchase confirmed, with session state correctly carried across the stateless requests via sessionKeeper.js

# Offline usage
Because USSD operates over standard GSM (Global System for Mobile Communications (originally Groupe Spécial Mobile)Uses a standard for second-generation (2G) digital cellular networks used by mobile phones.Feature: Uses SIM cards to let users switch devices easily) signaling rather than the internet,allowing it to work on both basic feature phones and smartphones without requiring data or Wi-Fi.
 You can learn more about its specific advantages from this USSD Meaning Overview or explore how it expands digital access from this USSD Financial Services Guide.