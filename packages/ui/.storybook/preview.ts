import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";

const preview: Preview = {
  parameters: {
      options: {
        // 👇 Default options
        dark: { name: "Dark", value: "#444" },
        light: { name: "Light", value: "#F7F9F2" },
        // 👇 Add your own
        "comparison-frame": { name: "comparison-frame", value: "#444444" },
        white: { name: "White", value: "#FFFFFF" },
      },
      initialGlobals: {
        // 👇 Set the initial background color
        backgrounds: { value: "comparison-frame" },
      },
    // backgrounds: {
    //   options: {
    //     "comparison-frame": { name: "comparison-frame", value: "#444444" },
    //     white: { name: "white", value: "#FFFFFF" }
    //   }
    // },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "padded",
  },

};

export default preview;
