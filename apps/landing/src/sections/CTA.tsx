import { Box, Button, Container, Text, Title } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { motion } from "framer-motion";
import classes from "./CTA.module.css";

const APP_URL = import.meta.env.VITE_APP_URL ?? "https://app.overcore.dev";

export function CTA() {
  return (
    <Box component="section" className={classes.wrapper}>
      {/* Background effects */}
      <div className={classes.gradient} />
      <div className={classes.gridPattern} />

      <Container size="sm" className={classes.container}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className={classes.content}
        >
          <Title order={2} className={classes.title}>
            Stop editing JSON.{" "}
            <Text
              component="span"
              inherit
              variant="gradient"
              gradient={{ from: "blue", to: "cyan", deg: 90 }}
            >
              Start building.
            </Text>
          </Title>

          <Text size="lg" c="dimmed" className={classes.description}>
            Free to use. No credit card required. Your themes, your pages, your
            control.
          </Text>

          <Button
            component="a"
            href={APP_URL}
            size="xl"
            variant="gradient"
            gradient={{ from: "blue", to: "cyan", deg: 90 }}
            rightSection={<IconArrowRight size={20} />}
            radius="xl"
            className={classes.button}
          >
            Open Overcore
          </Button>
        </motion.div>
      </Container>
    </Box>
  );
}
