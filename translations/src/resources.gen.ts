// AUTO-GENERATED from en.json by `yarn workspace translations sync`. Do not edit.

const resources = {
  "about": {
    "legal": "Legal",
    "imprint": "Imprint",
    "accessibility": "Accessibility",
    "aboutUs": "About us",
    "openSource": {
      "title": "Open source",
      "licenses": {
        "title": "Open source licenses",
        "version": "Version: {{version}}",
        "license": "License: {{license}}"
      },
      "sourceCode": "{{appName}} is open source software. The complete source code of the app is publicly available on <Link>GitHub</Link> under the MIT license.",
      "sbom": "A complete list of all third-party components used can be found in the <Link>Component inventory (SBoM)</Link>."
    }
  },
  "bescheidCheck": {
    "shortDescription": "Understand an official decision",
    "description": "Upload a Bescheid or BAMF decision to have it explained.",
    "introduction": "Upload your Bescheid and find out what it means. AI helps to recognize and translate the Bescheid. The explanations were written by experts. We also show you possible next steps and suitable counseling services.",
    "expertExplanations": "Explanations by experts",
    "upload": {
      "title": "Upload Bescheid",
      "dragTitle": "Drag your Bescheid here",
      "limits": "1 Bescheid · up to {{maxFiles}} pages",
      "hint": "Make sure that all pages are easy to read and belong to the same Bescheid. Formats: {{formats, list}}",
      "takePhoto": "Take photo",
      "selectFiles": "Select files",
      "addPages": "Add more pages",
      "yourFiles": "Your files:",
      "errors": {
        "unsupportedType": "Unsupported format: {{fileNames}}. Allowed formats are {{formats, list}}.",
        "tooLarge": "File too large: {{fileNames}}. Each file can be at most {{maxSize}} MB.",
        "duplicate": "Already added: {{fileNames}}.",
        "tooMany": "You can add up to {{maxFiles}} files. Not added: {{fileNames}}."
      }
    },
    "submit": "Check Bescheid",
    "privacy": "I have read the <Link>privacy policy</Link> and agree that my document will be processed for the analysis. Your document is only used for the analysis and is not stored permanently.",
    "disclaimer": "<strong>Note</strong> The explanations were written by people. AI only helps to classify your Bescheid. The {{name}} does not replace legal advice.",
    "progress": {
      "title": {
        "analyzing": "Your Bescheid is being analyzed..",
        "done": "Your analysis is ready"
      },
      "description": {
        "analyzing": "We read your Bescheid, identify the type of document and prepare the explanation. This may take a moment.",
        "done": "We have checked your Bescheid. You can now view the result."
      },
      "step": "Step {{step}}/{{total}}",
      "steps": {
        "uploading": "Uploading document",
        "scanning": "Reading document",
        "translating": "Translating document",
        "evaluating": "Analyzing document",
        "preparing": "Preparing answer",
        "done": "Analysis completed"
      },
      "showResult": "Show result",
      "startNewAnalysis": "Start new analysis",
      "failed": "Your Bescheid could not be analyzed. Please try again."
    },
    "counselingProfile": {
      "title": "Optional information for counseling services",
      "description": "This information helps us to show you suitable counseling services later. All questions are optional.",
      "privacy": "<strong>Privacy:</strong> Your information is only processed on your device. We do not store or share it.",
      "placeholder": "Please select",
      "hint": "You can also provide this information later.",
      "submit": "Apply",
      "applied": "Your information has been applied.",
      "residenceStatus": {
        "label": "Residence status",
        "options": {
          "noResidenceTitle": "No papers / Permission to reside / Toleration",
          "residenceTitle": "Residence permit / Settlement permit",
          "germanCitizenship": "German citizenship"
        }
      },
      "age": {
        "label": "Age",
        "options": {
          "under18": "Under 18",
          "from18To25": "18-25",
          "from26": "26 and older"
        }
      },
      "region": {
        "label": "Location"
      }
    },
    "result": {
      "title": "We have evaluated your Bescheid",
      "description": "We have recognized the type of your Bescheid. Below you can find out what this means for you.",
      "nextSteps": "What can you do now?",
      "documentTypeRecognized": "Document type recognized",
      "analysisFailed": "Analysis failed",
      "actionRequired": "Action required",
      "deadline": "Deadline",
      "deadlineUntil": "Deadline {{date}}",
      "notRecognized": {
        "title": "We could not evaluate your Bescheid",
        "description": "This may be due to the file. Or the {{name}} does not know this type of letter yet. You can try again right away.",
        "steps": {
          "tryAgain": {
            "title": "Try again",
            "description": "Take a photo of each page separately and completely. Lay the sheet flat, in daylight, without flash and shadows. Upload only one Bescheid at a time. Use one of the supported formats: {{formats, list}}."
          },
          "counseling": {
            "title": "Contact a counseling center",
            "description": "If it does not work or you are unsure, have your letter checked by a counseling service. Official letters can contain deadlines, sometimes of only one week. So go there soon. You can find addresses below."
          },
          "keepBescheid": {
            "title": "Keep your Bescheid",
            "description": "Keep the letter and the envelope in a safe place. Write down on which day you received the letter."
          }
        }
      }
    },
    "translation": {
      "title": "Bescheid in detail",
      "description": "Here you can see the original text and the full translation.",
      "aiTranslated": "AI-translated",
      "page": "Page {{number}}",
      "original": "Original text {{language}}",
      "translation": "Translation {{language}}"
    }
  },
  "categories": {
    "title": "Local information",
    "titleShort": "Information",
    "organization": {
      "title": "The contents of this page are from {{organization}}.",
      "description": "You can find more information about {{organization}} on <Link>{{domain}}</Link>."
    },
    "pdf": {
      "create": "Create a PDF",
      "disabled": "Creating a PDF is currently not possible in this language."
    }
  },
  "chat": {
    "subtitle": "Your digital search assistant",
    "description": "Get information about everyday life, services and support in Germany.",
    "bot": "Chatbot",
    "consultant": "Consultant",
    "typing": "Typing…",
    "askChat": "Ask {{name}}",
    "askQuestion": "Ask a question",
    "highlight": {
      "title": "Hello!",
      "description": "I'm <strong>{{name}}</strong>, your digital search assistant. Feel free to ask me your question."
    },
    "startNew": {
      "title": "Start new chat",
      "description": "Do you really want to start a new chat? The current chat history will be lost."
    },
    "unread_one": "1 unread chat message",
    "unread_two": "{{count}} unread chat messages",
    "unread_few": "{{count}} unread chat messages",
    "unread_many": "{{count}} unread chat messages",
    "unread_other": "{{count}} unread chat messages",
    "feedback": {
      "question": "Did we answer your question?",
      "yes": "Yes",
      "no": "No",
      "additionalQuestion": "What was missing, or what could we improve?",
      "shareOpinion": "Let us know what you think.",
      "placeholder": "Feel free to tell us more..."
    }
  },
  "common": {
    "actions": {
      "back": "Go back",
      "cancel": "Cancel",
      "clearInput": "Clear input",
      "close": "Close",
      "copy": "Copy",
      "minimize": "Minimize",
      "next": "Next",
      "ok": "Ok",
      "open": "Open",
      "openName": "Open {{name}}",
      "previous": "Previous",
      "remove": "Remove",
      "send": "Send",
      "skip": "Skip",
      "view": "View",
      "openExternal": "Open externally",
      "goToPage": "Go to page {{number}}",
      "showMore": "Show more",
      "showLess": "Show less",
      "showFilters": "Show filters",
      "hideFilters": "Hide filters"
    },
    "a11y": {
      "skipToContent": "Skip to content"
    },
    "state": {
      "copied": "Copied",
      "updatedAt": "Last update: {{date}}",
      "loading": "Loading…",
      "optional": "optional",
      "enabled": "enabled",
      "disabled": "disabled",
      "new": "new"
    },
    "labels": {
      "description": "Description",
      "menu": "Menu",
      "getOnPlayStore": "GET — On the Google Play Store",
      "assistant": {
        "title": "Digital Assistant",
        "description": "How can we help you today?"
      },
      "beta": "Beta",
      "aiSupported": "AI-supported"
    },
    "meta": {
      "description": "{{appName}} is your digital guide to life in Germany. Discover local information, events and advice. Always up to date and available in your own language."
    },
    "privacy": {
      "title": "Privacy policy",
      "confirmation": "I have read the <Link>privacy policy</Link> and agree to the processing and storage of my data.",
      "required": "Please agree to the privacy policy."
    },
    "contacts": {
      "title": "Contacts",
      "address": {
        "title": "Address",
        "copy": "Copy address"
      },
      "phone": {
        "title": "Phone number",
        "mobile": "Mobile phone number"
      },
      "email": "Email",
      "website": "Website"
    }
  },
  "error": {
    "title": "Error",
    "noSuitableAppInstalled": "No suitable app installed.",
    "forbidden": "You do not have access to this region.",
    "networkConnectionFailed": "The connection to the server failed.",
    "networkRequestFailed": "The request could not be processed.",
    "responseMappingFailed": "An error occurred while processing the server's response.",
    "rateLimited": "You sent too many requests. Please slow down.",
    "rateLimitedRetry": "Too many requests at the moment. The content will be loaded again automatically.",
    "seconds": "{{seconds}} s",
    "pageNotFound": "This page was not found",
    "nothingFound": "No results found.",
    "permissionRequired": "Permission required",
    "unknownError": "An unknown error occurred.",
    "tryAgain": "Try again"
  },
  "events": {
    "title": "Events",
    "onlineMeeting": "Online meeting",
    "error": {
      "notFound": "This event was not found.",
      "nothingFound": "No events found."
    },
    "recurrence": {
      "recurring": "recurring",
      "furtherDates": "Further dates",
      "untilDate": "until {{date}}"
    },
    "dateGroups": {
      "today": "Today",
      "tomorrow": "Tomorrow",
      "nextDays": "Next {{days}} days",
      "further": "Further"
    },
    "export": {
      "download": "Export",
      "addToCalendar": "Add to calendar",
      "added": "Added to the calendar",
      "calendar": "Calendar",
      "thisRecurrence": "Only this event",
      "allRecurrences": "This and all future events",
      "error": {
        "forbidden": "Access to the calendar is not permitted.",
        "nothingFound": "No suitable calendar"
      }
    },
    "filter": {
      "selectStart": "Select start date in the calendar",
      "selectEnd": "Select end date in the calendar",
      "from": "from",
      "to": "to",
      "reset": "Reset filter: {{filter}}",
      "error": {
        "invalidDate": "Invalid date",
        "endBeforeStart": "The start date should be before the end date."
      }
    }
  },
  "feedback": {
    "title": "Feedback",
    "give": "Give feedback",
    "description": "Select a rating and/or write a comment.",
    "comment": {
      "title": "Comment",
      "description": "Share your feedback with us! We welcome both positive and negative feedback, as it helps us to improve {{appName}}."
    },
    "contactEmail": "Email for further questions",
    "required": "Please select a reaction or write a comment in order to send feedback.",
    "rating": {
      "useful": "Useful",
      "notUseful": "Not useful"
    },
    "thanks": {
      "title": "Thank you very much for your feedback.",
      "description": "Your feedback has been sent successfully.",
      "addDetails": "Would you like to add any further details?"
    },
    "search": {
      "informationNotFound": "Not found what you were looking for?",
      "wantedInformation": "What information is missing?",
      "informationMissing": "Is information missing?",
      "searchTermDescription": "No result could be found for the following term:",
      "helpToImprove": "Help us improve {{appName}}.",
      "informUs": "Inform us",
      "tryOptions": "Try to:",
      "options": {
        "useSearchTerm": "search for a different search term",
        "useSingleWord": "search only for a single word or a term",
        "askChat": "ask your question directly in <Link>{{name}}</Link>"
      },
      "noResultsInUserLanguage": "Sorry, we could not find any matching results in your language.",
      "noResultsInUserAndSourceLanguage": "Sorry, we could not find any matching results in your language or in German."
    }
  },
  "intro": {
    "welcome": {
      "title": "Welcome to {{appName}}",
      "description": "In {{appName}}, you will find answers and tips in your native language. For example: Where can I find help? When am I allowed to work?"
    },
    "slides": {
      "search": {
        "title": "Simple Search",
        "description": "You can quickly find the right information through the search at the top right in the menu."
      },
      "languageChange": {
        "description": "You can change the language of {{appName}} in the top menu."
      },
      "places": {
        "title": "Offers Near You",
        "description": "In the map, you can find places near you, for example places for language courses."
      },
      "offline": {
        "title": "Works Offline Too",
        "description": "Don't always have internet? No problem. You can use {{appName}} even without internet."
      },
      "news": {
        "title": "Current News",
        "description": "What's new in your area? Find out in {{appName}}."
      }
    }
  },
  "ios": {
    "NSPhotoLibraryAddUsageDescription": "{{appName}} wants to save photos to your library.",
    "NSLocationWhenInUseUsageDescription": "{{appName}} wants to use your location to find nearby regions.",
    "NSLocationAlwaysAndWhenInUseUsageDescription": "{{appName}} wants to use your location to find nearby regions.",
    "NSCalendarsUsageDescription": "{{appName}} wants to access the calendar to add events.",
    "NSCalendarsFullAccessUsageDescription": "{{appName}} wants to access the calendar to add events."
  },
  "languages": {
    "change": "Change language",
    "changed": "Language changed to {{languageName}}",
    "search": "Search language",
    "error": {
      "noTranslation": "No translation available",
      "notFound": {
        "title": "Language not found",
        "question": "Language not found?",
        "description": "This page is not yet available in all languages. We are actively expanding our language options. You can request your language via the <Link>feedback</Link> function."
      }
    }
  },
  "malteHelpForm": {
    "supportNote": "We want you to feel safe and supported whenever you have problems or questions. The following contact form gives you the opportunity to get in touch with a contact person. You can specify the nature of your request and choose from various contact options.",
    "securityNote": "Your security is our top priority. Your data is treated with confidentiality so that your privacy is protected at all times.",
    "name": "Surname, first name",
    "roomNumber": "Room number",
    "howToBeContacted": "This is how I would like to be contacted:",
    "eMail": "via E-Mail",
    "telephone": "via the phone",
    "telephoneNumber": "Phone number",
    "personally": "Personally",
    "contactPerson": "Contact person:",
    "contactPersonAnyGender": "The gender of the contact person is irrelevant",
    "contactPersonGenderFemale": "I would like to be contacted by a female person",
    "contactPersonGenderMale": "I would like to be contacted by a male person",
    "contactReason": "Your request:",
    "maxCharacters": "maximum {{numberOfCharacters}} characters",
    "responseHint": "It may take a few working days before you receive a response. We will do our best to process your request as quickly as possible.",
    "submit": "Submit form",
    "submitSuccessful": "Form successfully submitted",
    "submitFailed": "Form could not be submitted",
    "submitFailedReasoning": "Please ensure a stable internet connection and try again.",
    "invalidEmailAddress": "The e-mail address you entered is invalid."
  },
  "news": {
    "title": "News",
    "sources": {
      "all": "All news",
      "local": "Local news",
      "national": "National news",
      "allShort": "All",
      "localShort": "Local",
      "nationalShort": "National"
    },
    "error": {
      "notFound": "This news could not be found.",
      "nothingFound": "No news found."
    }
  },
  "places": {
    "title": "Map",
    "accessible": "Accessible",
    "notAccessible": "Not accessible",
    "error": {
      "notFound": "This place was not found.",
      "nothingFound": "No places found."
    },
    "distance": "{{distance}} km away",
    "multiPlaceCount": {
      "address_two": "{{count}} Places for this address",
      "address_few": "{{count}} Places for this address",
      "address_many": "{{count}} Places for this address",
      "address_other": "{{count}} Places for this address"
    },
    "zoom": {
      "in": "Zoom in",
      "out": "Zoom out"
    },
    "filter": {
      "adjust": "Filter places",
      "onlyOpen": "Only show currently open places",
      "categories": "Categories",
      "alphabet": "A-Z",
      "show_zero": "Show 0 places",
      "show_one": "Show 1 place",
      "show_two": "Show {{count}} places",
      "show_few": "Show {{count}} places",
      "show_many": "Show {{count}} places",
      "show_other": "Show {{count}} places",
      "placeCount_zero": "0 places",
      "placeCount_one": "1 place",
      "placeCount_two": "{{count}} places",
      "placeCount_few": "{{count}} places",
      "placeCount_many": "{{count}} places",
      "placeCount_other": "{{count}} places"
    },
    "hours": {
      "title": "Opening hours",
      "allDay": "all day",
      "open": "open",
      "closed": "closed",
      "temporarilyClosed": "temporarily closed",
      "appointment": {
        "required": "Appointment required",
        "make": {
          "title": "Make an appointment",
          "description": "Make an appointment via <Link>the website</Link> or by phone."
        }
      }
    },
    "weekdays": {
      "montag": "Monday",
      "dienstag": "Tuesday",
      "mittwoch": "Wednesday",
      "donnerstag": "Thursday",
      "freitag": "Friday",
      "samstag": "Saturday",
      "sonntag": "Sunday"
    }
  },
  "regions": {
    "title": "Regions",
    "welcome": {
      "title": "Welcome to {{appName}}.",
      "description": "Your digital guide for all the information you need. Please select your region."
    },
    "change": "Change your region",
    "notFound": "This region was not found.",
    "search": {
      "region": "Search region",
      "description": "Choose your region or the next largest region, e.g. {{exampleRegion}}"
    },
    "nearby": {
      "nothingFound": "No nearby region.",
      "refresh": "Refresh nearby regions"
    }
  },
  "search": {
    "title": "Search",
    "searchContent": "Search content",
    "viewResult": "View search result",
    "resultCount_zero": "0 search results",
    "resultCount_one": "1 search result",
    "resultCount_two": "{{count}} search results",
    "resultCount_few": "{{count}} search results",
    "resultCount_many": "{{count}} search results",
    "resultCount_other": "{{count}} search results",
    "hint": "Enter a word or a short search term, for example “apartment” or “find apartment”.",
    "filterResults": "Filter search results",
    "types": {
      "all": "All",
      "categories": "Information",
      "events": "Event",
      "places": "Place"
    },
    "recentSearches": "Recent searches",
    "clearSearchHistory": "Clear all"
  },
  "settings": {
    "title": "Settings",
    "error": {
      "save": "Failed to save settings"
    },
    "sentry": {
      "title": "App stability",
      "description": "Improve {{appName}} by automatically sending crash reports"
    },
    "pushNotifications": {
      "title": "Push notifications",
      "description": "Receive push notifications for the latest local news"
    },
    "contrast": {
      "title": "High Contrast",
      "description": "The contrast mode improves the readability"
    },
    "externalSources": {
      "title": "External sources",
      "descriptionShort": "Specify which external sources are permitted.",
      "description": "You can permanently agree to the display of embedded content from third-party providers. You can revoke your consent here at any time.",
      "source": "Allow content from {{source}}",
      "optIn": "I agree that content from this external source is displayed to me.",
      "allowed": "This element contains content from this external source. You can block such content in the settings.",
      "blocked": "External content from this source has been blocked. You can allow this source in the settings.",
      "nothingFound": "No external sources available."
    }
  },
  "share": {
    "title": "Share",
    "message": "Just found: {{message}}",
    "copyLink": "Copy link",
    "qr": {
      "label": "QR code",
      "title": "Share via QR code",
      "description": "Share this page easily by scanning the QR code on another device."
    }
  },
  "suggestToRegion": {
    "title": "Suggest {{appName}} to your region",
    "description": "This concept of the Integreat-App has convinced you and you think that also your town, your district or your community could benefit from this digital solution? In this case you can simply become active here now.",
    "regionNotFoundCta": "Your region not found? Take action now!",
    "whatToDo": "This is what you can do:",
    "steps": {
      "getEmail": "Get the email address of your region",
      "copyText": "Copy this text",
      "fillPlaceholders": "Complete the [ ]-placeholders with your details",
      "send": "Send the email to your region"
    }
  },
  "tour": {
    "title": "App tour",
    "welcome": "This short tour shows you the most important features of the app.",
    "start": "Start tour",
    "progress": "Step {{current}} of {{total}}",
    "regionChange": {
      "description": "Select your <strong>region</strong> here to find local information."
    },
    "navigation": {
      "title": "Navigation",
      "description": "Switch between {{- navigationItems, list}} here."
    },
    "categories": {
      "title": "Discover topics",
      "description": "Discover information on topics such as <strong>Housing</strong>, <strong>Education</strong>, <strong>Work</strong> and more."
    },
    "searchAndLanguage": {
      "title": "Search and language",
      "description": "<strong>Search</strong> for local information, events and places or change the <strong>language</strong>."
    },
    "menu": {
      "title": "Additional features",
      "description": "Use further features here such as <strong>$t(categories:pdf.create)</strong>, <strong>$t(tts:title)</strong>, <strong>$t(share:title)</strong> and <strong>{{additionalFeature}}</strong>."
    },
    "chat": {
      "description": "Ask your questions here and quickly get suitable answers."
    },
    "finish": {
      "title": "Done!",
      "description": "Now you know the most important features. Good luck with {{appName}}!"
    }
  },
  "tts": {
    "title": "Read aloud",
    "pause": "Pause",
    "play": "Play",
    "error": {
      "languageNotSupported": "Language is not supported.",
      "nothingToRead": {
        "title": "Nothing to read",
        "description": "There is nothing to read on this page."
      },
      "noVoices": {
        "title": "No voice installed",
        "description": "No voice found. In order to use the read aloud functionality, a voice has to be installed. Please refer to the instructions for your operating system below."
      }
    }
  },
  "userLocation": {
    "nearby": "Near you",
    "show": "Show your own location",
    "loading": "Determining location…",
    "locationAccessRequired": "To display nearby regions, location access must be enabled.",
    "noPermission": "Location access required",
    "notAvailable": "Location services are disabled",
    "timeout": "Location not found"
  }
} as const

export default resources
