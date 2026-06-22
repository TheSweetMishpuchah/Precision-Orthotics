/* ============================================================================
   PRECISION ORTHOTICS — CENTRAL CONFIG
   ----------------------------------------------------------------------------
   👉 THIS IS THE MAIN FILE YOU EDIT.
   Almost everything on the website (prices, contact info, quiz questions,
   the lab order form, email placeholders, etc.) is controlled from here.

   You do NOT need to know how to code to change most of this — just edit the
   text between the quotation marks "like this" and save.

   Anything marked  ⚠️ PLACEHOLDER  should be replaced with real info later.
   ============================================================================ */

window.PO_CONFIG = {

  /* ──────────────────────────────────────────────────────────────────────
     1. BRAND
     ────────────────────────────────────────────────────────────────────── */
  brand: {
    name: "Precision Orthotics",
    tagline: "Custom orthotics, crafted for your feet.",
    // The little circular trust badge text shown on the homepage:
    badge: "Podiatry Backed Orthotics",
  },

  /* ──────────────────────────────────────────────────────────────────────
     2. CONTACT INFO  (shown on Contact page + footer)
     ⚠️ PLACEHOLDER — replace with your real details when ready.
     ────────────────────────────────────────────────────────────────────── */
  contact: {
    phone:        "XXX-XXX-XXXX",                    // ⚠️ PLACEHOLDER
    instagramUrl: "https://instagram.com/XXXXXXX",   // ⚠️ PLACEHOLDER
    instagram:    "@XXXXXXX",                         // ⚠️ PLACEHOLDER
    email:        "hello@precisionorthotics.com",     // ⚠️ PLACEHOLDER (public display email)
    location:     "New York, NY",                     // ⚠️ PLACEHOLDER
  },

  /* ──────────────────────────────────────────────────────────────────────
     3. EMAIL  (the inbox that receives orders + contact messages)
     ⚠️ PLACEHOLDER — set this to your official site email once created.
     NOTE: This is also set inside the backend (Code.gs). Update BOTH.
     ────────────────────────────────────────────────────────────────────── */
  email: {
    businessInbox: "your-official-email@example.com", // ⚠️ PLACEHOLDER
  },

  /* ──────────────────────────────────────────────────────────────────────
     4. PRICING
     Change the numbers to update prices everywhere on the site.
     ────────────────────────────────────────────────────────────────────── */
  pricing: {
    currency:       "USD",
    currencySymbol: "$",
    firstPairPrice:      220,   // price of the 1st pair
    additionalPairPrice: 130,   // price of EACH additional pair (the "2nd pair deal")
    shippingFee:         0,      // set above 0 to add a flat shipping fee
    addons: {
      // matches the lab form "UCBL ... under top cover (+$10)" option
      ucbl: { label: "UCBL Orthotic Plastazote under top cover", price: 10 },
    },
  },

  /* ──────────────────────────────────────────────────────────────────────
     5. LAB RETURN ADDRESS
     Customers normally use the PRE-PAID LABEL inside their kit, so they
     usually don't need this. It is shown only as a "just in case" reference.
     ⚠️ PLACEHOLDER — replace with the lab's real address when ready.
     ────────────────────────────────────────────────────────────────────── */
  lab: {
    returnAddress: "Precision Orthotics Lab — address provided on your pre-paid shipping label", // ⚠️ PLACEHOLDER
  },

  /* ──────────────────────────────────────────────────────────────────────
     6. BACKEND CONNECTION  (Google Apps Script)
     After you deploy backend/Code.gs as a Web App, paste its /exec URL here.
     Until then the site runs in "demo mode" (saves to your browser only).
     ────────────────────────────────────────────────────────────────────── */
  backend: {
    url: "", // ⚠️ PLACEHOLDER — paste your Apps Script Web App URL (ends in /exec)
  },

  /* ──────────────────────────────────────────────────────────────────────
     7. PAYMENTS  (Stripe)
     Leave enabled:false for now — orders still work, just without charging.
     When your Stripe account is ready, set enabled:true and paste the key.
     ────────────────────────────────────────────────────────────────────── */
  stripe: {
    enabled: false,            // ⚠️ flip to true when Stripe is ready
    publishableKey: "",         // ⚠️ PLACEHOLDER — Stripe publishable key (pk_live_... or pk_test_...)
    // The SECRET key lives ONLY in the backend (Code.gs) — never put it here.
  },

  /* ──────────────────────────────────────────────────────────────────────
     8. HOMEPAGE CONTENT
     ────────────────────────────────────────────────────────────────────── */
  home: {
    heroHeadline:  "Step into relief, made just for you.",
    heroSubtext:   "Premium custom orthotics, designed around your feet and backed by 30 years of podiatric expertise.",
    heroCtaPrimary:   "Take the Foot Quiz",
    heroCtaSecondary: "How It Works",

    // The "Do you need orthotics?" promo block:
    promoTitle: "Do you need orthotics?",
    promoText:  "If so, you've come to the right place. At Precision Orthotics you choose and customize the exact orthotic you need. We are podiatry backed and certain you'll receive a quality product crafted specifically for you.",

    // Trust badges row:
    trustPoints: [
      { icon: "ti-stethoscope",   text: "Podiatry Backed" },
      { icon: "ti-calendar-heart", text: "30 Years Experience" },
      { icon: "ti-adjustments",   text: "Fully Customized" },
      { icon: "ti-credit-card",   text: "FSA / HSA Accepted" },
    ],
  },

  /* ──────────────────────────────────────────────────────────────────────
     9. ABOUT THE PODIATRIST
     ⚠️ Update the name + details.
     ────────────────────────────────────────────────────────────────────── */
  podiatrist: {
    name:   "Our Podiatrist",  // ⚠️ PLACEHOLDER — add her name
    title:  "Doctor of Podiatric Medicine",
    blurb:  "With over 30 years of experience in podiatric medicine, our founding podiatrist has helped thousands of patients walk comfortably again. Every Precision Orthotics device is designed using the same clinical principles she has refined over three decades of practice — so you can trust that what you're stepping into is built on real expertise, not guesswork.",
  },

  /* ──────────────────────────────────────────────────────────────────────
     10. HOW IT WORKS  (shown on Order page + emailed to customers)
     Edit the steps freely.
     ────────────────────────────────────────────────────────────────────── */
  howItWorks: {
    intro: "Here's exactly how getting your custom orthotics works, from start to finish:",
    steps: [
      { icon: "ti-clipboard-check", title: "1. Place your order",
        text: "Take the quick foot quiz, review your tailored order form, and check out securely." },
      { icon: "ti-package",          title: "2. Receive your impression kit",
        text: "We ship you a box containing memory foam, your order form, and a pre-paid return shipping label. Keep the order form — it's important and must go back in the box." },
      { icon: "ti-footprint",        title: "3. Make your foot impressions",
        text: "Stand with a straight leg and step firmly into the foam — your LEFT foot in the left side and your RIGHT foot in the right side — to capture a clean impression of each foot." },
      { icon: "ti-truck-delivery",   title: "4. Ship it back",
        text: "Place the order form back in the box, seal it, and send it using the pre-paid shipping label that came in your kit. No trip to buy postage needed." },
      { icon: "ti-stethoscope",      title: "5. We craft & deliver",
        text: "Our lab receives your impressions, crafts your custom orthotics by hand, and ships them directly to your door." },
    ],
  },

  /* ──────────────────────────────────────────────────────────────────────
     11. BREAK-IN INSTRUCTIONS  (shown in FAQ + emailed with every order)
     ────────────────────────────────────────────────────────────────────── */
  breakIn: {
    title: "Breaking in your new orthotics",
    intro: "New orthotics take a little time to get used to. Please follow this break-in schedule:",
    steps: [
      "Day 1: Wear your orthotics for 1 hour.",
      "Day 2: Wear them for 2 hours.",
      "From there: Gradually increase your wear time each day until your feet feel comfortable moving around in them all day.",
    ],
    note: "You will not feel the full benefits immediately — consistent, gradual break-in is the key to long-term comfort and relief.",
  },

  /* ──────────────────────────────────────────────────────────────────────
     12. FAQ
     Add / remove / edit questions freely. They appear on the FAQ page.
     ────────────────────────────────────────────────────────────────────── */
  faq: [
    { q: "How do I order my custom orthotics?",
      a: "Take our quick foot quiz, then create an account to place your order. We mail you a foam impression kit with instructions and a pre-paid return label. Once your impressions come back, our lab begins crafting your custom orthotics." },

    { q: "How long does it take to receive my orthotics?",
      a: "After we receive your foot impressions, fabrication typically takes 10–14 business days. Shipping times vary based on your location." },

    { q: "Do you accept insurance?",
      a: "No, we do not accept insurance. We only accept FSA, HSA, Credit and Debit cards." },

    { q: "Do you keep my information for returning customers?",
      a: "Yes — we keep your information securely stored on your customer account so that reordering insoles is quick and easy whenever you need another pair." },

    { q: "Will I feel immediate relief?",
      a: "No. You need to follow the break-in instructions for your new orthotics in order to feel the benefits of the insole. Comfort builds gradually as your feet adjust." },

    { q: "How do I break in my new orthotics?",
      a: "Start by wearing them 1 hour the first day, 2 hours the second day, and gradually increase from there each day until your feet feel comfortable moving around in them all day." },

    { q: "How do the foam impressions work?",
      a: "Your kit contains a box with memory foam. Stand with a straight leg and step firmly into the foam — left foot in the left side, right foot in the right side — to capture each foot. Then place your order form back in the box and ship it using the pre-paid label provided." },
  ],

  /* ──────────────────────────────────────────────────────────────────────
     13. THE FOOT QUIZ
     ----------------------------------------------------------------------
     ⭐ SUPER EASY TO EDIT ⭐
     • To remove a question: delete its { ... } block.
     • To add a question: copy an existing block and change the text.
     • "mapsTo" connects a quiz answer to a field on the lab order form
       (see section 14). Use the exact field "name" from the form.
       Use mapsTo:"notes" to add the answer into Additional Instructions.
       Use mapsTo:null for a question that's just for guidance.
     • type can be: "text", "tel", "email", "address",
       "single" (pick one), "multi" (pick many), "dropdown".
     ────────────────────────────────────────────────────────────────────── */
  quiz: {
    title:    "Find Your Perfect Orthotic",
    subtitle: "Answer a few quick questions and we'll build your custom order form.",
    questions: [

      { id: "patient_name", type: "text",  mapsTo: "patient_name",
        question: "What is your name?",
        placeholder: "Full name",
        help: "So we can properly contact you about your order." },

      { id: "shoe_size", type: "text", mapsTo: "shoe_size",
        question: "What is your shoe size?",
        placeholder: "e.g. US 10 Men's",
        help: "Used to size your insoles correctly." },

      { id: "phone_number", type: "tel", mapsTo: "phone_number",
        question: "What is your phone number?",
        placeholder: "(555) 555-5555",
        help: "So we can reach you about your purchase if needed." },

      { id: "email", type: "email", mapsTo: "email",
        question: "What is your email address?",
        placeholder: "you@example.com",
        help: "Your receipt and order updates are sent here." },

      { id: "address", type: "address", mapsTo: "address",
        question: "What is your shipping address?",
        help: "Where we'll ship your impression kit and finished orthotics." },

      { id: "type", type: "single", mapsTo: "type",
        question: "What type of insole would you prefer?",
        options: [
          { value: "Sport",     label: "Sport",     img: "https://i.imgur.com/OROAE1V.png",
            fact: "A deep, supportive build ideal for active use and shock absorption." },
          { value: "Dress",     label: "Dress",     img: "https://i.imgur.com/yKmu8Aa.png",
            fact: "Slim profile that fits inside tighter formal footwear." },
          { value: "Semi-Flex", label: "Semi-Flex", img: "https://i.imgur.com/5VOuvfC.png",
            fact: "A balance of flexibility and support for everyday wear." },
          { value: "Rigid",     label: "Rigid",     img: "https://i.imgur.com/GueBwh0.png",
            fact: "Maximum structural correction for biomechanical issues." },
        ] },

      { id: "modifications", type: "multi", mapsTo: "modifications", optional: true,
        question: "Which modifications would you like to add?",
        help: "Optional — choose any that apply, or none.",
        options: [
          { value: "Met Pad",          label: "Metatarsal Pad" },
          { value: "Met Bar",          label: "Metatarsal Bar" },
          { value: "Neuroma Pad",      label: "Neuroma Pad" },
          { value: "Heel Spur",        label: "Heel Spur" },
          { value: "Arch Fill",        label: "Arch Fill" },
          { value: "Heel Lift",        label: "Heel Lift", extraInput: { name: "heel_lift_value", placeholder: "mm" } },
          { value: "1st Ray Cut Out",  label: "1st Ray Cut Out" },
          { value: "1st Ray Fill",     label: "1st Ray Fill" },
          { value: "Cuboid Pad",       label: "Cuboid Pad" },
          { value: "Reverse Morton's", label: "Reverse Morton's" },
          { value: "Scaphoid Pad",     label: "Scaphoid Pad" },
        ] },

      { id: "top_cover", type: "dropdown", mapsTo: "top_cover",
        question: "What top cover material would you like?",
        placeholder: "— Select top cover —",
        options: [
          { value: "Spenco",         label: "Spenco" },
          { value: "Perforated EVA", label: "Perforated EVA" },
          { value: "Leather",        label: "Leather" },
          { value: "Multi-Color EVA", label: "Multi-Color EVA" },
          { value: "Plastazote",     label: "Plastazote" },
        ],
        // Optional paid add-on tied to this question:
        addon: { name: "ucbl", label: "Add UCBL Orthotic Plastazote under top cover", priceKey: "ucbl" } },

      { id: "bottom_cover", type: "dropdown", mapsTo: "bottom_cover",
        question: "What bottom cover material would you like?",
        placeholder: "— Select bottom cover —",
        options: [
          { value: "No Bottom Cover", label: "No Bottom Cover" },
          { value: "Suede",      label: "Suede" },
          { value: "Vinyl",      label: "Vinyl" },
          { value: "EVA",        label: "EVA" },
          { value: "Cork",       label: "Cork" },
          { value: "Spenco",     label: "Spenco" },
          { value: "Leather",    label: "Leather" },
          { value: "Plastazote", label: "Plastazote" },
        ] },

      /* The questions below help us guide the recommendation. Their answers
         are added to the lab's "Additional Instructions" (mapsTo:"notes").
         Delete any you don't want. */
      { id: "arch_type", type: "single", mapsTo: "notes",
        question: "What best describes your arch type?",
        options: [
          { value: "Flat / Low arch",        label: "Flat / Low arch" },
          { value: "Normal / Medium arch",   label: "Normal / Medium arch" },
          { value: "High arch",              label: "High arch" },
          { value: "I'm not sure",           label: "I'm not sure" },
        ] },

      { id: "activity", type: "single", mapsTo: "notes",
        question: "What will you mainly use the insoles for?",
        options: [
          { value: "Everyday walking / work", label: "Everyday walking / work" },
          { value: "Running / sport",         label: "Running / sport" },
          { value: "Standing all day",        label: "Standing all day" },
          { value: "Dress / formal shoes",    label: "Dress / formal shoes" },
        ] },

      { id: "conditions", type: "single", mapsTo: "notes",
        question: "Do you have any of these diagnosed conditions?",
        options: [
          { value: "Plantar Fasciitis", label: "Plantar Fasciitis" },
          { value: "Diabetes",          label: "Diabetes" },
          { value: "Overpronation",     label: "Overpronation" },
          { value: "None of the above", label: "None of the above" },
        ] },

      { id: "additional_instructions", type: "text", mapsTo: "additional_instructions",
        optional: true,
        question: "Any additional instructions for the lab?",
        placeholder: "Optional — anything else we should know?",
        help: "Optional." },
    ],
  },

  /* ──────────────────────────────────────────────────────────────────────
     14. THE LAB ORDER FORM
     ----------------------------------------------------------------------
     This mirrors the official lab form. The quiz auto-fills it, and the
     customer reviews/edits it on the Order page before checkout.
     The completed form is emailed to you and saved to the customer account.

     ⭐ EASY TO EDIT ⭐  Remove a field by deleting its line. Add options by
     adding to an "options" array. Field "name" values must stay matching
     the quiz "mapsTo" values above.

     field "type" can be: text, date, tel, email, textarea,
       checkgroup (pick many), radiogroup (pick one), select, checkbox (single).
     ────────────────────────────────────────────────────────────────────── */
  orderForm: {
    title: "Custom Foot Orthotics Order Form",
    sections: [
      { title: "Patient Information", fields: [
        { name: "patient_name", label: "Patient Name", type: "text",  required: true },
        { name: "date",         label: "Date",         type: "date",  required: true, autoToday: true },
        { name: "shoe_size",    label: "Shoe Size",    type: "text" },
        { name: "phone_number", label: "Phone Number", type: "tel" },
        { name: "email",        label: "Email",        type: "email" },
      ]},
      { title: "Shipping Address", fields: [
        { name: "address_line1", label: "Address Line 1", type: "text", required: true },
        { name: "address_line2", label: "Address Line 2", type: "text" },
        { name: "city",          label: "City",           type: "text", required: true },
        { name: "state",         label: "State / Province", type: "text", required: true },
        { name: "country",       label: "Country",        type: "text", required: true },
        { name: "postal_code",   label: "Postal / ZIP Code", type: "text", required: true },
      ]},
      { title: "Type", fields: [
        { name: "type", label: "Insole Type", type: "checkgroup",
          options: ["Sport", "Dress", "Semi-Flex", "Rigid"] },
      ]},
      { title: "Modifications", fields: [
        { name: "modifications", label: "Modifications", type: "checkgroup",
          options: ["Met Pad", "Met Bar", "Neuroma Pad", "Heel Spur", "Arch Fill",
                    "Heel Lift", "1st Ray Cut Out", "1st Ray Fill", "Cuboid Pad",
                    "Reverse Morton's", "Scaphoid Pad"] },
        { name: "heel_lift_value", label: "Heel Lift (mm)", type: "text", inlineWith: "Heel Lift" },
      ]},
      { title: "Top Cover", fields: [
        { name: "top_cover", label: "Top Cover", type: "select",
          options: ["Spenco", "Perforated EVA", "Leather", "Multi-Color EVA", "Plastazote"] },
        { name: "ucbl", label: "UCBL Orthotic Plastazote under top cover (+$10)", type: "checkbox" },
      ]},
      { title: "Bottom Cover", fields: [
        { name: "bottom_cover", label: "Bottom Cover", type: "select",
          options: ["No Bottom Cover", "Suede", "Vinyl", "EVA", "Cork", "Spenco", "Leather", "Plastazote"] },
      ]},
      { title: "Additional Instructions", fields: [
        { name: "additional_instructions", label: "Additional Instructions", type: "textarea" },
      ]},
    ],
  },

  /* ──────────────────────────────────────────────────────────────────────
     15. REVIEWS
     ────────────────────────────────────────────────────────────────────── */
  reviews: {
    heading: "What our customers say",
    subtext: "Real reviews from real Precision Orthotics customers.",
    // Shown only until the backend is connected (demo examples). Once the
    // backend is live, approved reviews come from your Google Sheet instead.
    samples: [
      { name: "Maria G.",   rating: 5, text: "After years of heel pain, these are the first orthotics that actually helped. Worth every penny." },
      { name: "David L.",   rating: 5, text: "The quiz made ordering so easy and the fit is perfect. Highly recommend." },
      { name: "Sandra P.",  rating: 5, text: "You can tell these are made by someone who really knows feet. Incredible support." },
    ],
  },
};
