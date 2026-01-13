import {
  Alert,
  Anchor,
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Checkbox,
  Chip,
  Group,
  Loader,
  NavLink,
  Notification,
  Pagination,
  Radio,
  RangeSlider,
  SegmentedControl,
  Slider,
  Stack,
  Stepper,
  Switch,
  Tabs,
  Text,
  TextInput,
  Timeline,
  Title,
  TooltipFloating,
  Typography,
  VisuallyHidden,
} from "@mantine/core";
import {
  IconActivity,
  IconCheck,
  IconChevronRight,
  IconCircleOff,
  IconCode,
  IconExternalLink,
  IconEye,
  IconGauge,
  IconGitBranch,
  IconGitCommit,
  IconGitPullRequest,
  IconHome2,
  IconInfoCircle,
  IconMessageCircle,
  IconMessageDots,
  IconPhoto,
  IconSettings,
  IconX,
} from "@tabler/icons-react";
import { useState } from "react";
import firstImage from "./1.webp?url";
import secondImage from "./2.webp?url";
import thirdImage from "./3.webp?url";

// -------------------- BUTTON --------------------

export function ButtonExample() {
  return (
    <Group>
      <Button variant="default">Default</Button>
      <Button variant="filled">Filled</Button>
      <Button variant="gradient">Gradient</Button>
      <Button variant="light">Light</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="subtle">Subtle</Button>
      <Button variant="transparent">Transparent</Button>
      <Button variant="white">White</Button>
    </Group>
  );
}

// -------------------- CHECKBOX --------------------

export function CheckboxExample() {
  return (
    <Group>
      <Checkbox variant="filled" label="Filled" defaultChecked={false} />
      <Checkbox variant="filled" label="Filled" defaultChecked={true} />

      <Checkbox variant="outline" label="Outline" defaultChecked={false} />
      <Checkbox variant="outline" label="Outline" defaultChecked={true} />
    </Group>
  );
}

// -------------------- SWITCH --------------------

export function SwitchExample() {
  return (
    <Group>
      <Switch defaultChecked label="I agree to share my vibe level" />
      <Switch label="I already deployed something today" />
    </Group>
  );
}

// -------------------- RADIO --------------------

export function RadioExample() {
  return (
    <Stack>
      <Radio.Group
        name="favoriteFramework"
        label="Select your favorite framework/library"
        description="Choose wisely — this shapes your destiny"
        withAsterisk
        defaultValue={"react"}
      >
        <Group mt="xs">
          <Radio value="react" label="React" />
          <Radio value="svelte" label="Svelte" />
          <Radio value="ng" label="Angular" />
          <Radio value="vue" label="Vue" />
        </Group>
      </Radio.Group>

      <Radio.Group
        name="favoriteFood"
        label="Select your favorite food"
        description={
          <Text inherit span>
            This is{" "}
            <Text span inline inherit opacity={0.25}>
              only slightly
            </Text>{" "}
            judged
          </Text>
        }
        withAsterisk
        defaultValue={"hamburger"}
      >
        <Group mt="xs">
          <Radio value="hamburger" label="Hamburger" variant="outline" />
          <Radio value="pizza" label="Pizza" variant="outline" />
          <Radio value="fries" label="Fries" variant="outline" />
          <Radio value="salad" label="Salad" variant="outline" />
        </Group>
      </Radio.Group>
    </Stack>
  );
}

// -------------------- CHIP --------------------

export function ChipExample() {
  return (
    <Stack>
      <Chip.Group>
        <Group>
          <Chip value="1">Single chip</Chip>
          <Chip value="2">Can be selected</Chip>
          <Chip value="3">At a time</Chip>
        </Group>
      </Chip.Group>

      <Chip.Group multiple>
        <Group mt="md">
          <Chip value="1">Multiple chips</Chip>
          <Chip value="2">Can be selected</Chip>
          <Chip value="3">At a time</Chip>
        </Group>
      </Chip.Group>
    </Stack>
  );
}

// -------------------- TEXT INPUT --------------------

export function TextInputExample() {
  return (
    <Group grow>
      <TextInput
        label="Default"
        description="Input description"
        placeholder="Write something mildly profound"
        withAsterisk
      />

      <TextInput
        variant="filled"
        label="Filled"
        description="Enhanced styling"
        placeholder="A filled whisper"
      />

      <TextInput
        variant="unstyled"
        label="Unstyled"
        description="For minimalists"
        placeholder="Invisible thoughts"
      />
    </Group>
  );
}

// -------------------- ANCHOR --------------------

export function AnchorExample() {
  return (
    <Group>
      <Anchor variant="text">This is a text link</Anchor>
      <Anchor variant="gradient">This is a gradient link</Anchor>
    </Group>
  );
}

// -------------------- PAGINATION --------------------

export function PaginationExample() {
  return <Pagination total={10} withEdges />;
}

// -------------------- STEPPER --------------------

export function StepperExample() {
  const [active, setActive] = useState(1);
  const nextStep = () =>
    setActive((current) => (current < 3 ? current + 1 : current));
  const prevStep = () =>
    setActive((current) => (current > 0 ? current - 1 : current));

  return (
    <Stack>
      <Stepper active={active} onStepClick={setActive}>
        <Stepper.Step label="First step" description="Create an account">
          Step 1 content: Start your cosmic registration
        </Stepper.Step>

        <Stepper.Step label="Second step" description="Verify email">
          Step 2 content: Confirm your interstellar address
        </Stepper.Step>

        <Stepper.Step label="Final step" description="Get full access">
          Step 3 content: Unlock the full system
        </Stepper.Step>

        <Stepper.Completed>
          Completed — you’ve reached the end of the ritual.
        </Stepper.Completed>
      </Stepper>

      <Group justify="center" mt="xl">
        <Button variant="default" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep}>Next step</Button>
      </Group>
    </Stack>
  );
}

// -------------------- TABS --------------------

export function TabsExample() {
  return (
    <Stack>
      <Tabs defaultValue="gallery" variant="default">
        <Tabs.List>
          <Tabs.Tab value="gallery" leftSection={<IconPhoto size={12} />}>
            Gallery
          </Tabs.Tab>

          <Tabs.Tab
            value="messages"
            leftSection={<IconMessageCircle size={12} />}
          >
            Messages
          </Tabs.Tab>

          <Tabs.Tab value="settings" leftSection={<IconSettings size={12} />}>
            Settings
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="gallery">A curated collection of visuals</Tabs.Panel>
        <Tabs.Panel value="messages">Incoming transmissions</Tabs.Panel>
        <Tabs.Panel value="settings">Adjust your control panel</Tabs.Panel>
      </Tabs>

      <Tabs defaultValue="gallery" variant="outline">
        <Tabs.List>
          <Tabs.Tab value="gallery" leftSection={<IconPhoto size={12} />}>
            Gallery
          </Tabs.Tab>

          <Tabs.Tab
            value="messages"
            leftSection={<IconMessageCircle size={12} />}
          >
            Messages
          </Tabs.Tab>

          <Tabs.Tab value="settings" leftSection={<IconSettings size={12} />}>
            Settings
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="gallery">A curated collection of visuals</Tabs.Panel>
        <Tabs.Panel value="messages">Incoming transmissions</Tabs.Panel>
        <Tabs.Panel value="settings">Adjust your control panel</Tabs.Panel>
      </Tabs>

      <Tabs defaultValue="gallery" variant="pills">
        <Tabs.List>
          <Tabs.Tab value="gallery" leftSection={<IconPhoto size={12} />}>
            Gallery
          </Tabs.Tab>
          <Tabs.Tab
            value="messages"
            leftSection={<IconMessageCircle size={12} />}
          >
            Messages
          </Tabs.Tab>
          <Tabs.Tab value="settings" leftSection={<IconSettings size={12} />}>
            Settings
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="gallery">A curated collection of visuals</Tabs.Panel>
        <Tabs.Panel value="messages">Incoming transmissions</Tabs.Panel>
        <Tabs.Panel value="settings">Adjust your control panel</Tabs.Panel>
      </Tabs>
    </Stack>
  );
}

// -------------------- BADGE --------------------

export function BadgeExample() {
  return (
    <Group>
      <Badge variant="default">Default</Badge>
      <Badge variant="dot">Dot</Badge>
      <Badge variant="filled">Filled</Badge>
      <Badge variant="gradient">Gradient</Badge>
      <Badge variant="light">Light</Badge>
      <Badge variant="transparent">Transparent</Badge>
      <Badge variant="white">White</Badge>
    </Group>
  );
}

// -------------------- TIMELINE --------------------

export function TimelineExample() {
  return (
    <Timeline active={1} bulletSize={24} lineWidth={2}>
      <Timeline.Item bullet={<IconGitBranch size={12} />} title="New branch">
        <Text c="dimmed" size="sm">
          You created a new branch{" "}
          <Text variant="link" component="span" inherit>
            fix-notifications
          </Text>
        </Text>
        <Text size="xs" mt={4}>
          2 hours ago
        </Text>
      </Timeline.Item>

      <Timeline.Item bullet={<IconGitCommit size={12} />} title="Commits">
        <Text c="dimmed" size="sm">
          You pushed 23 commits to{" "}
          <Text variant="link" component="span" inherit>
            fix-notifications
          </Text>
        </Text>
        <Text size="xs" mt={4}>
          52 minutes ago
        </Text>
      </Timeline.Item>

      <Timeline.Item
        title="Pull request"
        bullet={<IconGitPullRequest size={12} />}
        lineVariant="dashed"
      >
        <Text c="dimmed" size="sm">
          You submitted a pull request{" "}
          <Text variant="link" component="span" inherit>
            Fix incorrect notification message (#187)
          </Text>
        </Text>
        <Text size="xs" mt={4}>
          34 minutes ago
        </Text>
      </Timeline.Item>

      <Timeline.Item title="Code review" bullet={<IconMessageDots size={12} />}>
        <Text c="dimmed" size="sm">
          <Text variant="link" component="span" inherit>
            Robert Gluesticker
          </Text>{" "}
          left a code review on your pull request
        </Text>
        <Text size="xs" mt={4}>
          12 minutes ago
        </Text>
      </Timeline.Item>
    </Timeline>
  );
}

// -------------------- ALERT --------------------

export function AlertExample() {
  const icon = <IconInfoCircle />;
  return (
    <Box
      display={"grid"}
      style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: "1rem" }}
    >
      <Alert variant="default" title="Alert Default" icon={icon}>
        A calm system notification arrives softly.
      </Alert>

      <Alert variant="filled" title="Alert Filled" icon={icon}>
        This one brings stronger emphasis.
      </Alert>

      <Alert variant="light" title="Alert Light" icon={icon}>
        A faint warning — barely there.
      </Alert>

      <Alert variant="outline" title="Alert Outline" icon={icon}>
        An outlined call for attention.
      </Alert>

      <Alert variant="transparent" title="Alert Transparent" icon={icon}>
        A subtle whisper of information.
      </Alert>

      <Alert variant="white" title="Alert White" icon={icon}>
        Clean, minimal, and gently informative.
      </Alert>
    </Box>
  );
}

// -------------------- LOADER --------------------

export function LoaderExample() {
  return (
    <Group>
      <Loader type="bars" />
      <Loader type="dots" />
      <Loader type="oval" />
    </Group>
  );
}

// -------------------- NOTIFICATION --------------------

export function NotificationExample() {
  const xIcon = <IconX size={20} />;
  const checkIcon = <IconCheck size={20} />;

  return (
    <Stack>
      <Notification title="We notify you that">
        Your presence here improves the interface.
      </Notification>

      <Notification icon={xIcon} color="red" title="Bummer!">
        A small issue appeared — nothing dramatic.
      </Notification>

      <Notification icon={checkIcon} color="teal" title="All good!">
        Everything is operating smoothly.
      </Notification>
    </Stack>
  );
}

// -------------------- SEGMENTED CONTROL --------------------

export function SegmentedControlExample() {
  const [value, setValue] = useState("react");

  const iconProps = {
    style: { display: "block" },
    size: 20,
    stroke: 1.5,
  };

  return (
    <Stack align="start">
      <SegmentedControl
        value={value}
        onChange={setValue}
        data={[
          { label: "React", value: "react" },
          { label: "Angular", value: "ng" },
          { label: "Vue", value: "vue" },
          { label: "Svelte", value: "svelte" },
        ]}
      />

      <SegmentedControl
        data={[
          {
            value: "preview",
            label: (
              <>
                <IconEye {...iconProps} />
                <VisuallyHidden>Preview</VisuallyHidden>
              </>
            ),
          },
          {
            value: "code",
            label: (
              <>
                <IconCode {...iconProps} />
                <VisuallyHidden>Code</VisuallyHidden>
              </>
            ),
          },
          {
            value: "export",
            label: (
              <>
                <IconExternalLink {...iconProps} />
                <VisuallyHidden>Export</VisuallyHidden>
              </>
            ),
          },
        ]}
      />
    </Stack>
  );
}

// -------------------- SLIDER --------------------

export function SliderExample() {
  return (
    <Stack py={"md"} maw={"50%"} mx={"auto"} gap={"4rem"}>
      <Slider />

      <Slider
        defaultValue={40}
        marks={[
          { value: 20, label: "20%" },
          { value: 50, label: "50%" },
          { value: 80, label: "80%" },
        ]}
      />

      <RangeSlider
        defaultValue={[20, 60]}
        marks={[
          { value: 20, label: "20%" },
          { value: 50, label: "50%" },
          { value: 80, label: "80%" },
        ]}
      />

      <Slider
        restrictToMarks
        defaultValue={25}
        marks={Array.from({ length: 5 }).map((_, index) => ({
          value: index * 25,
        }))}
      />

      <RangeSlider
        restrictToMarks
        defaultValue={[5, 15]}
        marks={[
          { value: 5 },
          { value: 15 },
          { value: 25 },
          { value: 35 },
          { value: 70 },
          { value: 80 },
          { value: 90 },
        ]}
      />
    </Stack>
  );
}

// -------------------- NAVLINK --------------------

export function NavLinkExample() {
  return (
    <>
      <NavLink
        href="#required-for-focus"
        label="With icon"
        leftSection={<IconHome2 size={16} stroke={1.5} />}
      />
      <NavLink
        href="#required-for-focus"
        label="With right section"
        leftSection={<IconGauge size={16} stroke={1.5} />}
        rightSection={
          <IconChevronRight
            size={12}
            stroke={1.5}
            className="mantine-rotate-rtl"
          />
        }
      />
      <NavLink
        href="#required-for-focus"
        label="Disabled"
        leftSection={<IconCircleOff size={16} stroke={1.5} />}
        disabled
      />
      <NavLink
        href="#required-for-focus"
        label="With description"
        description="Additional information"
        leftSection={
          <Badge size="xs" color="red" circle>
            3
          </Badge>
        }
      />
      <NavLink
        href="#required-for-focus"
        label="Active subtle"
        leftSection={<IconActivity size={16} stroke={1.5} />}
        rightSection={
          <IconChevronRight
            size={12}
            stroke={1.5}
            className="mantine-rotate-rtl"
          />
        }
        variant="subtle"
        active
      />
      <NavLink
        href="#required-for-focus"
        label="Active light"
        leftSection={<IconActivity size={16} stroke={1.5} />}
        rightSection={
          <IconChevronRight
            size={12}
            stroke={1.5}
            className="mantine-rotate-rtl"
          />
        }
        active
      />
      <NavLink
        href="#required-for-focus"
        label="Active filled"
        leftSection={<IconActivity size={16} stroke={1.5} />}
        rightSection={
          <IconChevronRight
            size={12}
            stroke={1.5}
            className="mantine-rotate-rtl"
          />
        }
        variant="filled"
        active
      />
    </>
  );
}

// -------------------- AVATAR --------------------

export function AvatarExample() {
  const names = [
    "Lionel Messi",
    "René Favaloro",
    "Gustavo Cerati",
    "Charly García",
    "Carlos Gardel",
    "Manuel Belgrano",
    "Jorge Luis Borges",
    "Manu Ginóbili",
    "Astor Piazzolla",
    "Javier Milei",
  ];

  const avatars = names.map((name) => (
    <TooltipFloating key={name} label={name} position="bottom" offset={16 * 2}>
      <Box style={{ pointerEvents: "all" }} px={"0.25rem"}>
        <Avatar name={name} color="initials" />
      </Box>
    </TooltipFloating>
  ));
  return (
    <Group gap={0} style={{ rowGap: "0.5rem" }}>
      {avatars}
    </Group>
  );
}

// -------------------- TITLE --------------------

export function TitleExample() {
  return (
    <>
      <Title order={1}>This is h1 title</Title>
      <Title order={2}>This is h2 title</Title>
      <Title order={3}>This is h3 title</Title>
      <Title order={4}>This is h4 title</Title>
      <Title order={5}>This is h5 title</Title>
      <Title order={6}>This is h6 title</Title>
    </>
  );
}

// -------------------- TEXT --------------------

export function TextExample() {
  return (
    <>
      <Text size="xs">Extra small text</Text>
      <Text size="sm">Small text</Text>
      <Text size="md">Default text</Text>
      <Text size="lg">Large text</Text>
      <Text size="xl">Extra large text</Text>
      <Text fw={500}>Semibold</Text>
      <Text fw={700}>Bold</Text>
      <Text fs="italic">Italic</Text>
      <Text td="underline">Underlined</Text>
      <Text td="line-through">Strikethrough</Text>
      <Text c="dimmed">Dimmed text</Text>
      <Text c="blue">Blue text</Text>
      <Text c="teal.4">Teal 4 text</Text>
      <Text tt="uppercase">Uppercase</Text>
      <Text tt="capitalize">Capitalized text</Text>
      <Text ta="center">Aligned to center</Text>
      <Text ta="right">Aligned to right</Text>
    </>
  );
}

// -------------------- TYPOGRAPHY (SIN CAMBIOS) --------------------

export function TypographyExample() {
  return (
    <Typography maw={"68ch"} mx={"auto"}>
      <div>
        <br />

        <h1 style={{ textAlign: "center" }}>
          DON JULIO AND HIS COW VS. THE GALACTIC GILES
        </h1>

        <br />

        <p>
          Out in the middle of La Pampa, Argentina, lives Don Julio, a gaucho
          tougher than dried mate. His cow, Margarita, had seen more action than
          a Netflix series. One night, after smoking a joint thicker than
          chorizo, Julio saw lights in the sky and thought:
        </p>

        <p>
          <em>- "Qué cagada se mandaron estos boludos del gobierno ahora?"</em>{" "}
          (<i>"What shit have those government idiots pulled now?"</i>).
        </p>

        <h2>ALIEN INVASION: CAMPO EDITION</h2>

        <p>
          The lights got closer, and suddenly there it was—a spaceship shaped
          like a giant mate gourd landing in his pasture.
        </p>

        <Center>
          <img
            src={firstImage}
            alt={"Julio and Margarita's UFO encounter"}
            width={400}
            style={{
              aspectRatio: "1 / 1",
              background: "black",
            }}
          />
        </Center>

        <ul>
          <li>The aliens wore LED ponchos.</li>
          <li>They had helmets shaped like alfajores.</li>
          <li>They spoke Spanish worse than British tourists.</li>
        </ul>

        <blockquote>
          "Greetings, earth peasant! We claim this land!" said the leader.
          <br />
          Don Julio spat out his yerba mate and replied:
          <br />
          <strong>“Chupame un huevo, cabeza de alfajor.”</strong> <br />(
          <i>"Suck my balls, alfajor-head."</i>)
        </blockquote>

        <h3>THE EPIC BATTLE</h3>

        <p>
          Armed with his pitchfork, Don Julio charged while Margarita trampled
          two aliens like they were soft medialunas. The third alien collapsed
          after trying fernet for the first time.
        </p>

        <Center>
          <img
            src={secondImage}
            alt={"Don Julio and Margarita fighting aliens"}
            width={400}
            style={{
              aspectRatio: "1 / 1",
              background: "black",
            }}
          />
        </Center>

        <h4>BATTLE REPORT</h4>

        <table>
          <thead>
            <tr>
              <th>Fighter</th>
              <th>Status</th>
              <th>Battle Skill</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Don Julio</td>
              <td>Victory (still high)</td>
              <td>Pitchfork Master</td>
            </tr>
            <tr>
              <td>Margarita (the cow)</td>
              <td>Hero of the Day</td>
              <td>Alien Crusher</td>
            </tr>
            <tr>
              <td>Aliens</td>
              <td>Defeated</td>
              <td>Unable to handle Fernet</td>
            </tr>
          </tbody>
        </table>

        <hr />

        <h5>VICTORIOUS CODE SNIPPET</h5>

        <p>
          Julio uploaded the following "protective" JavaScript to the alien
          systems:
        </p>

        <pre>
          <code>{`const defense = () => "Tomátela, extraterrestre boludo!";`}</code>
        </pre>

        <p>The spaceship vanished, leaving only the scent of burnt alfajor.</p>

        <Center>
          <img
            src={thirdImage}
            alt={"Don Julio and Margarita celebrating victory"}
            width={400}
            style={{
              aspectRatio: "1 / 1",
              background: "black",
            }}
          />
        </Center>

        <h6>LEGENDS NEVER DIE</h6>

        <p>
          Julio hugged Margarita and whispered:{" "}
          <em>“Eso es patriotismo, vaca querida.”</em> (
          <i>"That's patriotism, my dear cow."</i>)
        </p>
      </div>

      <br />
      <br />
    </Typography>
  );
}
