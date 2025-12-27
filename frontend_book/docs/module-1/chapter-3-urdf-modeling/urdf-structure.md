---
title: URDF Structure for Humanoid Robots
description: Understanding the XML format and humanoid-specific elements in URDF
sidebar_position: 10
tags: [urdf, xml, structure, modeling, humanoid]
difficulty: intermediate
estimatedReadingTime: 12
---

# URDF Structure for Humanoid Robots

This section introduces the Unified Robot Description Format (URDF), focusing specifically on its application to humanoid robots. URDF is an XML-based format that describes robot models including links, joints, and other properties.

## What is URDF?

URDF (Unified Robot Description Format) is an XML-based format used in ROS to describe robot models. For humanoid robots, URDF is crucial for:

- **Simulation**: Creating accurate physics models for simulators like Gazebo
- **Visualization**: Displaying robots correctly in tools like RViz
- **Kinematic analysis**: Computing forward and inverse kinematics
- **Control**: Understanding robot structure for motion planning

## Basic URDF Structure

### Root Element

Every URDF file has a single root element:

```xml
<?xml version="1.0"?>
<robot name="humanoid_robot" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <!-- Robot content goes here -->
</robot>
```

### Links

Links represent rigid bodies in the robot. For humanoid robots, these typically include:

- Torso/Body
- Head
- Arms (upper and lower)
- Legs (upper and lower)
- Hands/Feet

```xml
<link name="base_link">
  <visual>
    <geometry>
      <box size="0.5 0.2 0.2"/>
    </geometry>
    <material name="blue">
      <color rgba="0 0 1 1"/>
    </material>
  </visual>
  <collision>
    <geometry>
      <box size="0.5 0.2 0.2"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="1.0"/>
    <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
  </inertial>
</link>
```

### Visual and Collision Properties

For humanoid robots, it's important to distinguish between visual and collision elements:

```xml
<link name="left_upper_arm">
  <visual>
    <!-- What the robot looks like -->
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
    <material name="arm_material">
      <color rgba="0.8 0.8 0.8 1"/>
    </material>
  </visual>
  <collision>
    <!-- What the physics engine uses -->
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="0.5"/>
    <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.0001"/>
  </inertial>
</link>
```

## Joints in Humanoid Robots

### Joint Types

Humanoid robots typically use these joint types:

1. **Revolute**: Rotational joints with limited range (e.g., elbow, knee)
2. **Continuous**: Rotational joints without limits (e.g., shoulder)
3. **Prismatic**: Linear joints (rare in humanoid robots)
4. **Fixed**: No movement (e.g., sensor mounting)

```xml
<joint name="left_elbow_joint" type="revolute">
  <parent link="left_upper_arm"/>
  <child link="left_lower_arm"/>
  <origin xyz="0 0 0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-2.356" upper="0" effort="100" velocity="3.0"/>
  <dynamics damping="0.1" friction="0.0"/>
</joint>
```

### Humanoid Joint Configuration

For a typical humanoid, joints are configured as follows:

```xml
<!-- Neck joint - allows head to turn -->
<joint name="neck_joint" type="revolute">
  <parent link="torso"/>
  <child link="head"/>
  <origin xyz="0 0 0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-0.5" upper="0.5" effort="10" velocity="1.0"/>
</joint>

<!-- Shoulder joint - allows arm rotation -->
<joint name="left_shoulder_joint" type="continuous">
  <parent link="torso"/>
  <child link="left_upper_arm"/>
  <origin xyz="0.1 0.2 0.2" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit effort="100" velocity="2.0"/>
</joint>

<!-- Elbow joint - limited rotation -->
<joint name="left_elbow_joint" type="revolute">
  <parent link="left_upper_arm"/>
  <child link="left_lower_arm"/>
  <origin xyz="0 0 0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-2.356" upper="0" effort="100" velocity="3.0"/>
</joint>
```

## Complete Humanoid URDF Example

Here's a simplified humanoid robot URDF structure:

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid" xmlns:xacro="http://www.ros.org/wiki/xacro">

  <!-- Base link - torso -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.5"/>
      </geometry>
      <material name="grey">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="10.0"/>
      <inertia ixx="0.5" ixy="0" ixz="0" iyy="0.5" iyz="0" izz="0.2"/>
    </inertial>
  </link>

  <!-- Head -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="skin">
        <color rgba="1 0.8 0.6 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <inertia ixx="0.02" ixy="0" ixz="0" iyy="0.02" iyz="0" izz="0.02"/>
    </inertial>
  </link>

  <!-- Neck joint -->
  <joint name="neck_joint" type="revolute">
    <parent link="base_link"/>
    <child link="head"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.5" upper="0.5" effort="10" velocity="1.0"/>
  </joint>

  <!-- Left arm -->
  <link name="left_upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="arm">
        <color rgba="0.8 0.8 0.8 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <link name="left_lower_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
      <material name="arm">
        <color rgba="0.8 0.8 0.8 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.8"/>
      <inertia ixx="0.008" ixy="0" ixz="0" iyy="0.008" iyz="0" izz="0.0008"/>
    </inertial>
  </link>

  <!-- Left shoulder joint -->
  <joint name="left_shoulder_joint" type="revolute">
    <parent link="base_link"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.05 0.15 0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2.0"/>
  </joint>

  <!-- Left elbow joint -->
  <joint name="left_elbow_joint" type="revolute">
    <parent link="left_upper_arm"/>
    <child link="left_lower_arm"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="0" upper="2.356" effort="50" velocity="2.0"/>
  </joint>

  <!-- Similar structures for right arm, legs, etc. -->

</robot>
```

## URDF Properties for Humanoid Robots

### Materials

Materials define the visual appearance:

```xml
<material name="red">
  <color rgba="1 0 0 1"/>
</material>

<material name="blue">
  <color rgba="0 0 1 1"/>
</material>

<material name="white">
  <color rgba="1 1 1 1"/>
</material>
```

### Inertial Properties

For humanoid robots, accurate inertial properties are crucial for simulation:

```xml
<inertial>
  <mass value="5.0"/>
  <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.05"/>
</inertial>
```

The inertia values depend on the shape and mass distribution. For common shapes:

- **Box**: `Ixx = m/12 * (h² + d²)`, `Iyy = m/12 * (w² + d²)`, `Izz = m/12 * (w² + h²)`
- **Cylinder**: `Ixx = Iyy = m/12 * (3r² + h²)`, `Izz = m/2 * r²`
- **Sphere**: `Ixx = Iyy = Izz = 2/5 * m * r²`

## Xacro for Complex Humanoid Models

Xacro (XML Macros) allows for more complex humanoid models:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="advanced_humanoid">

  <!-- Define properties -->
  <xacro:property name="M_PI" value="3.1415926535897931" />
  <xacro:property name="arm_mass" value="1.0" />
  <xacro:property name="arm_length" value="0.3" />
  <xacro:property name="arm_radius" value="0.05" />

  <!-- Macro for arm links -->
  <xacro:macro name="arm_link" params="name xyz length radius mass">
    <link name="${name}">
      <visual>
        <origin xyz="${xyz}" rpy="0 0 0"/>
        <geometry>
          <cylinder length="${length}" radius="${radius}"/>
        </geometry>
        <material name="arm_material">
          <color rgba="0.8 0.8 0.8 1"/>
        </material>
      </visual>
      <collision>
        <origin xyz="${xyz}" rpy="0 0 0"/>
        <geometry>
          <cylinder length="${length}" radius="${radius}"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="${mass}"/>
        <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
      </inertial>
    </link>
  </xacro:macro>

  <!-- Use the macro to create arms -->
  <xacro:arm_link name="left_upper_arm" xyz="0 0 0.15" length="0.3" radius="0.05" mass="1.0"/>

</robot>
```

## Common Humanoid URDF Elements

### Transmission Elements

For simulation and control, transmission elements define how actuators connect to joints:

```xml
<transmission name="left_elbow_trans">
  <type>transmission_interface/SimpleTransmission</type>
  <joint name="left_elbow_joint">
    <hardwareInterface>PositionJointInterface</hardwareInterface>
  </joint>
  <actuator name="left_elbow_motor">
    <hardwareInterface>PositionJointInterface</hardwareInterface>
    <mechanicalReduction>1</mechanicalReduction>
  </actuator>
</transmission>
```

### Gazebo Elements

For simulation in Gazebo, special elements can be added:

```xml
<gazebo reference="left_upper_arm">
  <material>Gazebo/Blue</material>
  <mu1>0.2</mu1>
  <mu2>0.2</mu2>
</gazebo>
```

## Best Practices for Humanoid URDF

### 1. Proper Coordinate Systems

Use consistent coordinate systems across the robot:
- X: Forward (toward head in humanoid)
- Y: Left (from robot's perspective)
- Z: Up (opposite to gravity)

### 2. Realistic Inertial Properties

Ensure inertial properties are realistic for stable simulation:
- Mass values should reflect real robot weights
- Inertia values should match the physical dimensions
- Center of mass should be properly positioned

### 3. Appropriate Joint Limits

Set realistic joint limits based on the physical robot:
- Prevent impossible poses
- Match the actual mechanical constraints
- Consider safety margins

### 4. Hierarchical Structure

Organize the URDF with a clear hierarchy:
- Start from the base link
- Connect each component systematically
- Maintain a tree structure (no loops)

## Tools for Working with URDF

### Validation

Always validate your URDF files:

```bash
check_urdf robot.urdf
```

### Visualization

Visualize your robot in RViz:

```bash
ros2 run rviz2 rviz2
```

Then add a RobotModel display and point it to your URDF.

### Debugging

Use these tools to debug URDF issues:

```bash
# Parse and check URDF
ros2 run urdf_parser_kinematics urdf_to_graphviz robot.urdf

# View the kinematic chain
ros2 run tf2_tools view_frames
```

## Summary

URDF is fundamental to humanoid robotics in ROS 2. Understanding its structure allows you to:
- Create accurate robot models for simulation
- Enable proper visualization and kinematic analysis
- Set up robot models for control applications
- Integrate with various ROS 2 tools and simulators

Proper URDF structure is essential for the success of humanoid robotics projects, affecting everything from simulation accuracy to control performance.

## Navigation

- **Previous**: [Chapter 3 Introduction](./index.md)
- **Next**: [Links, Joints, and Coordinate Frames](./links-joints-frames.md)
- **Up**: [Chapter 3](./index.md)