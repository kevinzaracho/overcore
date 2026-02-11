import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/',
    component: ComponentCreator('/', '31a'),
    routes: [
      {
        path: '/',
        component: ComponentCreator('/', 'c8f'),
        routes: [
          {
            path: '/',
            component: ComponentCreator('/', 'dc3'),
            routes: [
              {
                path: '/components/button',
                component: ComponentCreator('/components/button', '92c'),
                exact: true,
                sidebar: "docs"
              },
              {
                path: '/components/card',
                component: ComponentCreator('/components/card', '4a6'),
                exact: true,
                sidebar: "docs"
              },
              {
                path: '/concepts/overview',
                component: ComponentCreator('/concepts/overview', 'def'),
                exact: true,
                sidebar: "docs"
              },
              {
                path: '/getting-started/first-theme',
                component: ComponentCreator('/getting-started/first-theme', '92c'),
                exact: true,
                sidebar: "docs"
              },
              {
                path: '/getting-started/installation',
                component: ComponentCreator('/getting-started/installation', 'e0c'),
                exact: true,
                sidebar: "docs"
              },
              {
                path: '/',
                component: ComponentCreator('/', '5f4'),
                exact: true,
                sidebar: "docs"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
