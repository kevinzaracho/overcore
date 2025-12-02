/**
 * Contact Page Template
 * 
 * A professional contact page with form, contact info cards, map placeholder and FAQ.
 */

import type { PageTemplate } from "./index";
import type { PageNode } from "@shared/schemas";

function generateId(): string {
  return crypto.randomUUID();
}

function createContactNodes(): PageNode[] {
  return [
    // ========================================
    // HEADER SECTION
    // ========================================
    {
      id: generateId(),
      type: "Box",
      props: {
        py: "xl",
        style: {
          background: "linear-gradient(180deg, var(--mantine-color-blue-light) 0%, var(--mantine-color-body) 100%)",
        },
      },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "md", py: "xl" },
          children: [
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "md" },
              children: [
                {
                  id: generateId(),
                  type: "Badge",
                  props: { variant: "light", color: "blue", size: "lg", children: "Contact Us" },
                },
                {
                  id: generateId(),
                  type: "Title",
                  props: { order: 1, ta: "center", children: "Get in Touch" },
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: {
                    size: "lg",
                    c: "dimmed",
                    ta: "center",
                    maw: 500,
                    children: "Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
                  },
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // CONTACT INFO CARDS
    // ========================================
    {
      id: generateId(),
      type: "Container",
      props: { size: "lg", py: "xl" },
      children: [
        {
          id: generateId(),
          type: "SimpleGrid",
          props: { cols: 3, spacing: "xl" },
          children: [
            // Email Card
            {
              id: generateId(),
              type: "Card",
              props: { padding: "xl", radius: "md", withBorder: true },
              children: [
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: 60, radius: "xl", variant: "light", color: "blue" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconMail", size: "1.75rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", size: "lg", ta: "center", children: "Email Us" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { c: "dimmed", ta: "center", size: "sm", children: "Our team will respond within 24 hours" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "mailto:hello@example.com", fw: "500", children: "hello@example.com" },
                    },
                  ],
                },
              ],
            },
            // Phone Card
            {
              id: generateId(),
              type: "Card",
              props: { padding: "xl", radius: "md", withBorder: true },
              children: [
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: 60, radius: "xl", variant: "light", color: "green" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconPhone", size: "1.75rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", size: "lg", ta: "center", children: "Call Us" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { c: "dimmed", ta: "center", size: "sm", children: "Mon-Fri from 9am to 6pm" },
                    },
                    {
                      id: generateId(),
                      type: "Anchor",
                      props: { href: "tel:+1234567890", fw: "500", children: "+1 (234) 567-890" },
                    },
                  ],
                },
              ],
            },
            // Location Card
            {
              id: generateId(),
              type: "Card",
              props: { padding: "xl", radius: "md", withBorder: true },
              children: [
                {
                  id: generateId(),
                  type: "Stack",
                  props: { align: "center", gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ThemeIcon",
                      props: { size: 60, radius: "xl", variant: "light", color: "violet" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconMapPin", size: "1.75rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "600", size: "lg", ta: "center", children: "Visit Us" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { c: "dimmed", ta: "center", size: "sm", children: "Come say hello at our office" },
                    },
                    {
                      id: generateId(),
                      type: "Text",
                      props: { fw: "500", ta: "center", children: "123 Innovation Street, Tech City" },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // CONTACT FORM & MAP SECTION
    // ========================================
    {
      id: generateId(),
      type: "Box",
      props: { py: "xl", bg: "var(--mantine-color-gray-light)" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "lg", py: "xl" },
          children: [
            {
              id: generateId(),
              type: "SimpleGrid",
              props: { cols: 2, spacing: "xl" },
              children: [
                // Contact Form
                {
                  id: generateId(),
                  type: "Paper",
                  props: { p: "xl", radius: "md", shadow: "sm" },
                  children: [
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "lg" },
                      children: [
                        {
                          id: generateId(),
                          type: "Title",
                          props: { order: 3, children: "Send us a Message" },
                        },
                        // Name Fields
                        {
                          id: generateId(),
                          type: "SimpleGrid",
                          props: { cols: 2, spacing: "md" },
                          children: [
                            {
                              id: generateId(),
                              type: "TextInput",
                              props: {
                                label: "First Name",
                                placeholder: "John",
                                required: true,
                              },
                            },
                            {
                              id: generateId(),
                              type: "TextInput",
                              props: {
                                label: "Last Name",
                                placeholder: "Doe",
                                required: true,
                              },
                            },
                          ],
                        },
                        // Email
                        {
                          id: generateId(),
                          type: "TextInput",
                          props: {
                            label: "Email",
                            placeholder: "your@email.com",
                            required: true,
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconMail", size: "1rem" },
                              meta: { internal: true, label: "leftSection" },
                            },
                          ],
                        },
                        // Phone
                        {
                          id: generateId(),
                          type: "TextInput",
                          props: {
                            label: "Phone (Optional)",
                            placeholder: "+1 (234) 567-890",
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconPhone", size: "1rem" },
                              meta: { internal: true, label: "leftSection" },
                            },
                          ],
                        },
                        // Subject
                        {
                          id: generateId(),
                          type: "Select",
                          props: {
                            label: "Subject",
                            placeholder: "Select a topic",
                            data: ["General Inquiry", "Technical Support", "Sales", "Partnership", "Other"],
                            required: true,
                          },
                        },
                        // Message
                        {
                          id: generateId(),
                          type: "Textarea",
                          props: {
                            label: "Message",
                            placeholder: "How can we help you?",
                            minRows: 4,
                            required: true,
                          },
                        },
                        // Checkbox
                        {
                          id: generateId(),
                          type: "Checkbox",
                          props: {
                            label: "I agree to the privacy policy and terms of service",
                          },
                        },
                        // Submit Button
                        {
                          id: generateId(),
                          type: "Button",
                          props: {
                            size: "md",
                            variant: "gradient",
                            gradient: { from: "blue", to: "cyan" },
                            children: "Send Message",
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconSend", size: "1rem" },
                              meta: { internal: true, label: "rightSection" },
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                // Map Placeholder / Office Info
                {
                  id: generateId(),
                  type: "Stack",
                  props: { gap: "xl" },
                  children: [
                    // Map Placeholder
                    {
                      id: generateId(),
                      type: "Paper",
                      props: {
                        h: 250,
                        radius: "md",
                        bg: "var(--mantine-color-dark-4)",
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        },
                      },
                      children: [
                        {
                          id: generateId(),
                          type: "Stack",
                          props: { align: "center", gap: "xs" },
                          children: [
                            {
                              id: generateId(),
                              type: "ThemeIcon",
                              props: { size: 60, radius: "xl", variant: "light", color: "gray" },
                              children: [
                                {
                                  id: generateId(),
                                  type: "TablerIcon",
                                  props: { icon: "IconMap", size: "1.75rem" },
                                },
                              ],
                            },
                            {
                              id: generateId(),
                              type: "Text",
                              props: { c: "dimmed", children: "Map Integration Placeholder" },
                            },
                          ],
                        },
                      ],
                    },
                    // Office Hours
                    {
                      id: generateId(),
                      type: "Paper",
                      props: { p: "xl", radius: "md", shadow: "sm" },
                      children: [
                        {
                          id: generateId(),
                          type: "Stack",
                          props: { gap: "md" },
                          children: [
                            {
                              id: generateId(),
                              type: "Title",
                              props: { order: 4, children: "Office Hours" },
                            },
                            {
                              id: generateId(),
                              type: "Stack",
                              props: { gap: "xs" },
                              children: [
                                {
                                  id: generateId(),
                                  type: "Group",
                                  props: { justify: "space-between" },
                                  children: [
                                    {
                                      id: generateId(),
                                      type: "Text",
                                      props: { c: "dimmed", children: "Monday - Friday" },
                                    },
                                    {
                                      id: generateId(),
                                      type: "Text",
                                      props: { fw: "500", children: "9:00 AM - 6:00 PM" },
                                    },
                                  ],
                                },
                                {
                                  id: generateId(),
                                  type: "Group",
                                  props: { justify: "space-between" },
                                  children: [
                                    {
                                      id: generateId(),
                                      type: "Text",
                                      props: { c: "dimmed", children: "Saturday" },
                                    },
                                    {
                                      id: generateId(),
                                      type: "Text",
                                      props: { fw: "500", children: "10:00 AM - 4:00 PM" },
                                    },
                                  ],
                                },
                                {
                                  id: generateId(),
                                  type: "Group",
                                  props: { justify: "space-between" },
                                  children: [
                                    {
                                      id: generateId(),
                                      type: "Text",
                                      props: { c: "dimmed", children: "Sunday" },
                                    },
                                    {
                                      id: generateId(),
                                      type: "Text",
                                      props: { fw: "500", c: "red", children: "Closed" },
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // FAQ SECTION
    // ========================================
    {
      id: generateId(),
      type: "Container",
      props: { size: "md", py: "xl" },
      children: [
        {
          id: generateId(),
          type: "Stack",
          props: { gap: "xl" },
          children: [
            // Section Header
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "xs" },
              children: [
                {
                  id: generateId(),
                  type: "Badge",
                  props: { variant: "light", color: "orange", children: "FAQ" },
                },
                {
                  id: generateId(),
                  type: "Title",
                  props: { order: 2, ta: "center", children: "Frequently Asked Questions" },
                },
              ],
            },
            // Accordion
            {
              id: generateId(),
              type: "Accordion",
              props: { variant: "separated", radius: "md" },
              children: [
                // FAQ 1
                {
                  id: generateId(),
                  type: "AccordionItem",
                  props: { value: "response-time" },
                  children: [
                    {
                      id: generateId(),
                      type: "AccordionControl",
                      props: { children: "What is your typical response time?" },
                    },
                    {
                      id: generateId(),
                      type: "AccordionPanel",
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", children: "We aim to respond to all inquiries within 24 hours during business days. For urgent matters, please call our support line for immediate assistance." },
                        },
                      ],
                    },
                  ],
                },
                // FAQ 2
                {
                  id: generateId(),
                  type: "AccordionItem",
                  props: { value: "support-channels" },
                  children: [
                    {
                      id: generateId(),
                      type: "AccordionControl",
                      props: { children: "What support channels do you offer?" },
                    },
                    {
                      id: generateId(),
                      type: "AccordionPanel",
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", children: "We offer support via email, phone, and live chat. Premium customers also have access to dedicated account managers and priority support queues." },
                        },
                      ],
                    },
                  ],
                },
                // FAQ 3
                {
                  id: generateId(),
                  type: "AccordionItem",
                  props: { value: "demo" },
                  children: [
                    {
                      id: generateId(),
                      type: "AccordionControl",
                      props: { children: "Can I schedule a demo?" },
                    },
                    {
                      id: generateId(),
                      type: "AccordionPanel",
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", children: "Absolutely! You can schedule a personalized demo with our team. Just fill out the contact form above and select 'Sales' as the subject, or contact us directly at sales@example.com." },
                        },
                      ],
                    },
                  ],
                },
                // FAQ 4
                {
                  id: generateId(),
                  type: "AccordionItem",
                  props: { value: "partnership" },
                  children: [
                    {
                      id: generateId(),
                      type: "AccordionControl",
                      props: { children: "Do you offer partnership opportunities?" },
                    },
                    {
                      id: generateId(),
                      type: "AccordionPanel",
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", children: "Yes, we have various partnership programs including reseller agreements, integration partnerships, and affiliate programs. Contact our partnerships team for more information." },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // ========================================
    // SOCIAL LINKS SECTION
    // ========================================
    {
      id: generateId(),
      type: "Box",
      props: { py: "xl", bg: "var(--mantine-color-dark-7)" },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "sm" },
          children: [
            {
              id: generateId(),
              type: "Stack",
              props: { align: "center", gap: "lg" },
              children: [
                {
                  id: generateId(),
                  type: "Text",
                  props: { c: "white", fw: "500", children: "Follow us on social media" },
                },
                {
                  id: generateId(),
                  type: "Group",
                  props: { gap: "md" },
                  children: [
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "light", color: "gray", size: "xl", radius: "xl" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandTwitter", size: "1.5rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "light", color: "gray", size: "xl", radius: "xl" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandLinkedin", size: "1.5rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "light", color: "gray", size: "xl", radius: "xl" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandGithub", size: "1.5rem" },
                        },
                      ],
                    },
                    {
                      id: generateId(),
                      type: "ActionIcon",
                      props: { variant: "light", color: "gray", size: "xl", radius: "xl" },
                      children: [
                        {
                          id: generateId(),
                          type: "TablerIcon",
                          props: { icon: "IconBrandDiscord", size: "1.5rem" },
                        },
                      ],
                    },
                  ],
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: { size: "sm", c: "dimmed", children: "© 2024 Your Company. All rights reserved." },
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

export const contactTemplate: PageTemplate = {
  id: "contact",
  name: "Contact Page",
  description: "Professional contact page with form, info cards, office hours and FAQ section",
  category: "forms",
  icon: "IconMail",
  nodes: createContactNodes(),
};
