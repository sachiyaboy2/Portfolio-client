import React from "react";

export function WhatsAppInput(props) {
  return <input name="whatsapp" type="tel" autoComplete="tel" maxLength={32}
    placeholder="+94 77 123 4567" {...props} />;
}

export function WhatsAppLink({ number, children, ...props }) {
  if (!number || !/^\+[1-9]\d{7,14}$/.test(number)) return null;
  return <a href={"https://wa.me/" + number.slice(1)} target="_blank" rel="noreferrer" {...props}>
    {children || number}
  </a>;
}
