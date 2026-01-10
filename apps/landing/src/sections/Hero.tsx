import { Box, Button, Container, Group, Text, Title } from "@mantine/core";
import { IconArrowRight, IconPlayerPlay } from "@tabler/icons-react";
import { motion } from "framer-motion";
import classes from "./Hero.module.css";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

export function Hero() {
  return (
    <Box className={classes.hero}>
      {/* Background gradient */}
      <div className={classes.gradient} />
      <div className={classes.gridPattern} />

      <Container size="lg" className={classes.container}>
        <div className={classes.content}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Text
              component="span"
              size="sm"
              fw={500}
              className={classes.badge}
            >
              Visual Design System Editor
            </Text>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Title className={classes.title}>
              Design systems{" "}
              <Text
                component="span"
                inherit
                variant="gradient"
                gradient={{ from: "blue", to: "cyan", deg: 90 }}
              >
                you can see.
              </Text>
            </Title>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Text className={classes.description} size="xl" c="dimmed">
              Visual theme editor for Mantine. Build themes, construct pages, and
              ship production-ready UI — all from a visual workspace.
            </Text>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Group gap="md" className={classes.actions}>
              <Button
                component="a"
                href={APP_URL}
                size="xl"
                variant="gradient"
                gradient={{ from: "blue", to: "cyan", deg: 90 }}
                rightSection={<IconArrowRight size={20} />}
                radius="xl"
                className={classes.primaryButton}
              >
                Start Building
              </Button>
              <Button
                component="a"
                href="#features"
                size="xl"
                variant="default"
                leftSection={<IconPlayerPlay size={20} />}
                radius="xl"
                className={classes.secondaryButton}
              >
                See Features
              </Button>
            </Group>
          </motion.div>

          <motion.div
            className={classes.preview}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            <div className={classes.browserFrame}>
              <div className={classes.browserHeader}>
                <div className={classes.browserDots}>
                  <span />
                  <span />
                  <span />
                </div>
                <div className={classes.browserUrl}>
                  <Text size="xs" c="dimmed">
                    app.overcore.dev
                  </Text>
                </div>
              </div>
              <div className={classes.browserContent}>
                {/* Editor mockup */}
                <div className={classes.editorMockup}>
                  <div className={classes.sidebar}>
                    <div className={classes.sidebarItem} data-active="true" />
                    <div className={classes.sidebarItem} />
                    <div className={classes.sidebarItem} />
                    <div className={classes.sidebarItem} />
                  </div>
                  <div className={classes.mainArea}>
                    <div className={classes.toolbar}>
                      <div className={classes.toolbarItem} />
                      <div className={classes.toolbarItem} />
                      <div className={classes.toolbarItem} />
                    </div>
                    <div className={classes.canvas}>
                      <div className={classes.componentCard}>
                        <div className={classes.cardHeader} />
                        <div className={classes.cardBody}>
                          <div className={classes.cardLine} style={{ width: "80%" }} />
                          <div className={classes.cardLine} style={{ width: "60%" }} />
                        </div>
                        <div className={classes.cardButtons}>
                          <div className={classes.cardButton} data-primary="true" />
                          <div className={classes.cardButton} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={classes.inspector}>
                    <div className={classes.inspectorTitle} />
                    <div className={classes.inspectorField} />
                    <div className={classes.inspectorField} />
                    <div className={classes.inspectorField} />
                    <div className={classes.colorPicker}>
                      <div className={classes.colorSwatch} style={{ background: "#228be6" }} />
                      <div className={classes.colorSwatch} style={{ background: "#40c057" }} />
                      <div className={classes.colorSwatch} style={{ background: "#fab005" }} />
                      <div className={classes.colorSwatch} style={{ background: "#fa5252" }} />
                      <div className={classes.colorSwatch} style={{ background: "#7950f2" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </Box>
  );
}
