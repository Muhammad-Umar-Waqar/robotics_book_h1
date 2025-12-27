// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Introduction',
      items: [
        'intro',
        'tutorial',
      ],
    },
    {
      type: 'category',
      label: 'Module 1: ROS 2 Architecture Fundamentals',
      items: [
        'module-1/index',
        'module-1/chapter-1-fundamentals/index',
        'module-1/chapter-1-fundamentals/nodes-topics-services',
        'module-1/chapter-1-fundamentals/dds-communication',
        'module-1/chapter-1-fundamentals/ros1-vs-ros2',
      ],
    },
    {
      type: 'category',
      label: 'Module 2: The Digital Twin (Gazebo & Unity)',
      items: [
        'module-2-digital-twin/physics-simulation-with-gazebo',
        'module-2-digital-twin/sensor-simulation',
        'module-2-digital-twin/human-robot-interaction-in-unity',
      ],
    },
    {
      type: 'category',
      label: 'Module 3: The AI-Robot Brain (NVIDIA Isaac™)',
      items: [
        'module-3-ai-robot-brain/isaac-sim-foundations',
        'module-3-ai-robot-brain/isaac-ros-perception',
        'module-3-ai-robot-brain/nav2-navigation',
      ],
    },
    {
      type: 'category',
      label: 'Module 4: Vision-Language-Action (VLA)',
      items: [
        'module-4-vla-integration/voice-to-action-interfaces',
        'module-4-vla-integration/llm-based-cognitive-planning',
        'module-4-vla-integration/capstone-autonomous-humanoid',
      ],
    },
    {
      type: 'category',
      label: 'Module 5: Humanoid Robot Modeling with URDF',
      items: [
        'module-1/chapter-3-urdf-modeling/index',
        'module-1/chapter-3-urdf-modeling/urdf-structure',
        'module-1/chapter-3-urdf-modeling/links-joints-frames',
        'module-1/chapter-3-urdf-modeling/simulation-control',
      ],
    },
  ],
};

module.exports = sidebars;