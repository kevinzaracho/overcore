/**
 * Authentication / Login Page Template
 * 
 * A beautiful login/signup form with branding and social login options.
 */

import type { PageTemplate } from "./index";
import type { PageNode } from "@shared/schemas";

function generateId(): string {
  return crypto.randomUUID();
}

function createAuthLoginNodes(): PageNode[] {
  return [
    // Full page container
    {
      id: generateId(),
      type: "Box",
      props: {
        mih: "100vh",
        style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, var(--mantine-color-blue-6) 0%, var(--mantine-color-violet-6) 100%)",
        },
      },
      children: [
        {
          id: generateId(),
          type: "Container",
          props: { size: "xs", w: "100%" },
          children: [
            // Main Card
            {
              id: generateId(),
              type: "Paper",
              props: { radius: "lg", p: "xl", shadow: "xl", withBorder: false },
              children: [
                {
                  id: generateId(),
                  type: "Stack",
                  props: { gap: "lg" },
                  children: [
                    // Header with Logo
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { align: "center", gap: "xs" },
                      children: [
                        {
                          id: generateId(),
                          type: "ThemeIcon",
                          props: {
                            size: 60,
                            radius: "xl",
                            variant: "gradient",
                            gradient: { from: "blue", to: "cyan" },
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconRocket", size: "1.75rem" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Title",
                          props: { order: 2, ta: "center", children: "Welcome Back" },
                        },
                        {
                          id: generateId(),
                          type: "Text",
                          props: { c: "dimmed", ta: "center", size: "sm", children: "Sign in to your account to continue" },
                        },
                      ],
                    },

                    // Social Login Buttons
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "sm" },
                      children: [
                        {
                          id: generateId(),
                          type: "Button",
                          props: {
                            variant: "default",
                            fullWidth: true,
                            size: "md",
                            children: "Continue with Google",
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconBrandGoogle", size: "1.25rem" },
                              meta: { internal: true, label: "leftSection" },
                            },
                          ],
                        },
                        {
                          id: generateId(),
                          type: "Button",
                          props: {
                            variant: "default",
                            fullWidth: true,
                            size: "md",
                            children: "Continue with GitHub",
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconBrandGithub", size: "1.25rem" },
                              meta: { internal: true, label: "leftSection" },
                            },
                          ],
                        },
                      ],
                    },

                    // Divider
                    {
                      id: generateId(),
                      type: "Divider",
                      props: { label: "Or continue with email", labelPosition: "center" },
                    },

                    // Login Form
                    {
                      id: generateId(),
                      type: "Stack",
                      props: { gap: "md" },
                      children: [
                        // Email Input
                        {
                          id: generateId(),
                          type: "TextInput",
                          props: {
                            label: "Email",
                            placeholder: "your@email.com",
                            size: "md",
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
                        // Password Input
                        {
                          id: generateId(),
                          type: "PasswordInput",
                          props: {
                            label: "Password",
                            placeholder: "Your password",
                            size: "md",
                            required: true,
                          },
                          children: [
                            {
                              id: generateId(),
                              type: "TablerIcon",
                              props: { icon: "IconLock", size: "1rem" },
                              meta: { internal: true, label: "leftSection" },
                            },
                          ],
                        },
                        // Remember me & Forgot password
                        {
                          id: generateId(),
                          type: "Group",
                          props: { justify: "space-between" },
                          children: [
                            {
                              id: generateId(),
                              type: "Checkbox",
                              props: { label: "Remember me", size: "sm" },
                            },
                            {
                              id: generateId(),
                              type: "Anchor",
                              props: {
                                href: "#",
                                size: "sm",
                                c: "blue",
                                children: "Forgot password?",
                              },
                            },
                          ],
                        },
                        // Submit Button
                        {
                          id: generateId(),
                          type: "Button",
                          props: {
                            fullWidth: true,
                            size: "md",
                            variant: "gradient",
                            gradient: { from: "blue", to: "cyan" },
                            children: "Sign In",
                          },
                        },
                      ],
                    },

                    // Sign Up Link
                    {
                      id: generateId(),
                      type: "Group",
                      props: { justify: "center", gap: "xs" },
                      children: [
                        {
                          id: generateId(),
                          type: "Text",
                          props: { size: "sm", c: "dimmed", children: "Don't have an account?" },
                        },
                        {
                          id: generateId(),
                          type: "Anchor",
                          props: { href: "#", size: "sm", fw: "500", children: "Sign up" },
                        },
                      ],
                    },
                  ],
                },
              ],
            },

            // Footer Links
            {
              id: generateId(),
              type: "Group",
              props: { justify: "center", mt: "lg", gap: "md" },
              children: [
                {
                  id: generateId(),
                  type: "Anchor",
                  props: { href: "#", size: "xs", c: "white", underline: "hover", children: "Privacy Policy" },
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: { c: "white", size: "xs", children: "•" },
                },
                {
                  id: generateId(),
                  type: "Anchor",
                  props: { href: "#", size: "xs", c: "white", underline: "hover", children: "Terms of Service" },
                },
                {
                  id: generateId(),
                  type: "Text",
                  props: { c: "white", size: "xs", children: "•" },
                },
                {
                  id: generateId(),
                  type: "Anchor",
                  props: { href: "#", size: "xs", c: "white", underline: "hover", children: "Contact Support" },
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

export const authLoginTemplate: PageTemplate = {
  id: "auth-login",
  name: "Login / Sign In",
  description: "Authentication page with email/password form and social login options",
  category: "forms",
  icon: "IconLogin",
  nodes: createAuthLoginNodes(),
};
