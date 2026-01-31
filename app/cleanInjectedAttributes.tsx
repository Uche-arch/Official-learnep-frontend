"use client";

// Cleans up extension-injected attributes before React hydrates
import {useEffect} from "react";

export function CleanInjectedAttributes() {
  useEffect(() => {
    const body = document.body;
    const unwantedAttributes = [
      'data-new-gr-c-s-check-loaded', // Grammarly
      'data-gr-ext-installed',        // Grammarly
      'data-lastpass-icon-root',      // LastPass
      'data-a11y-status-message'      // Some accessibility tools
    ];
    
    unwantedAttributes.forEach(attr => {
      if (body.hasAttribute(attr)) {
        body.removeAttribute(attr);
      }
    });
  }, []);
  
  return null;
}
