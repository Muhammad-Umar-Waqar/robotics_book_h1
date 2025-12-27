---
title: Links, Joints, and Coordinate Frames
description: Understanding how links, joints, and coordinate frames work together in humanoid robots
sidebar_position: 11
tags: [urdf, links, joints, frames, kinematics]
difficulty: intermediate
estimatedReadingTime: 15
---

# Links, Joints, and Coordinate Frames

This section explores how links, joints, and coordinate frames work together in humanoid robots, explaining their roles and relationships in the robot's kinematic structure.

## Understanding the Components

### Links

Links represent rigid bodies in a robot model. In humanoid robots, links correspond to physical parts of the body:

- **Base Link**: Usually the torso or pelvis (the root of the kinematic tree)
- **Limb Links**: Arms, legs, head
- **End-Effector Links**: Hands, feet
- **Sensor Links**: Camera mounts, IMU locations

#### Link Properties

Each link has several important properties:

1. **Visual**: How the link appears in visualization tools
2. **Collision**: How the link interacts in physics simulation
3. **Inertial**: Mass and inertia properties for dynamics simulation

```xml
<link name="left_upper_arm">
  <!-- Visual properties - how it looks -->
  <visual>
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
    <material name="arm_material">
      <color rgba="0.8 0.8 0.8 1"/>
    </material>
  </visual>

  <!-- Collision properties - how it collides -->
  <collision>
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
  </collision>

  <!-- Inertial properties - mass and dynamics -->
  <inertial>
    <mass value="1.0"/>
    <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
  </inertial>
</link>
```

### Joints

Joints connect links and define how they can move relative to each other. In humanoid robots, joints model the mechanical connections between body parts.

#### Joint Properties

Each joint has several important properties:

1. **Parent/Child**: Links connected by the joint
2. **Type**: How the joint moves
3. **Origin**: Position and orientation of the joint relative to parent
4. **Axis**: Direction of motion (for revolute joints)
5. **Limits**: Range of motion constraints

```xml
<joint name="left_shoulder_joint" type="revolute">
  <!-- Joint connects parent to child -->
  <parent link="torso"/>
  <child link="left_upper_arm"/>

  <!-- Joint position relative to parent -->
  <origin xyz="0.05 0.2 0.2" rpy="0 0 0"/>

  <!-- Axis of rotation -->
  <axis xyz="0 1 0"/>

  <!-- Joint limits -->
  <limit lower="-1.57" upper="1.57" effort="50" velocity="2.0"/>

  <!-- Joint dynamics -->
  <dynamics damping="0.1" friction="0.0"/>
</joint>
```

### Coordinate Frames

Coordinate frames define reference systems attached to links. They are crucial for:

- **Localization**: Where sensors are positioned
- **Kinematics**: Calculating positions of end-effectors
- **Control**: Specifying target locations in space

Each link has an associated coordinate frame with:
- **Origin**: Position relative to parent frame
- **Orientation**: Rotation relative to parent frame
- **Axes**: X, Y, Z directions

## Humanoid-Specific Considerations

### Kinematic Chain Structure

Humanoid robots have a typical kinematic structure:

```
Base (Torso/Pelvis)
├── Head
├── Left Arm
│   ├── Left Upper Arm
│   ├── Left Lower Arm
│   └── Left Hand
├── Right Arm
│   ├── Right Upper Arm
│   ├── Right Lower Arm
│   └── Right Hand
├── Left Leg
│   ├── Left Upper Leg
│   ├── Left Lower Leg
│   └── Left Foot
└── Right Leg
    ├── Right Upper Leg
    ├── Right Lower Leg
    └── Right Foot
```

### Base Link Selection

The choice of base link affects the entire kinematic structure:

- **Torso**: Common for upper-body tasks
- **Pelvis**: Better for full-body locomotion
- **World**: For fixed-base manipulators

```xml
<!-- Example base link for humanoid -->
<link name="base_link">
  <visual>
    <geometry>
      <box size="0.2 0.3 0.5"/> <!-- Torso dimensions -->
    </geometry>
    <material name="body_material">
      <color rgba="0.5 0.5 0.5 1"/>
    </material>
  </visual>
  <inertial>
    <mass value="15.0"/>
    <inertia ixx="1.0" ixy="0" ixz="0" iyy="1.0" iyz="0" izz="0.5"/>
  </inertial>
</link>
```

## Joint Types in Humanoid Robots

### Revolute Joints

Most common in humanoid robots, allowing rotation around a single axis:

```xml
<joint name="left_elbow_joint" type="revolute">
  <parent link="left_upper_arm"/>
  <child link="left_lower_arm"/>
  <origin xyz="0 0 0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/> <!-- Rotate around Y-axis -->
  <limit lower="-2.356" upper="0" effort="100" velocity="3.0"/> <!-- -135° to 0° -->
</joint>
```

### Continuous Joints

Allow unlimited rotation (e.g., shoulders):

```xml
<joint name="left_shoulder_yaw" type="continuous">
  <parent link="torso"/>
  <child link="left_upper_arm"/>
  <origin xyz="0.05 0.15 0.2" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <!-- No limits for continuous joints -->
</joint>
```

### Fixed Joints

Connect links with no relative motion (e.g., sensor mounting):

```xml
<joint name="camera_mount" type="fixed">
  <parent link="head"/>
  <child link="camera_frame"/>
  <origin xyz="0.05 0 0.05" rpy="0 0 0"/>
</joint>
```

## Coordinate Frame Conventions

### ROS Coordinate Convention

ROS uses the right-handed coordinate system:
- **X**: Forward (toward head in humanoid)
- **Y**: Left (from robot's perspective)
- **Z**: Up (opposite to gravity)

### Frame Naming

Consistent naming conventions help with understanding:

- **Base frames**: `base_link`, `base_footprint`
- **Limb frames**: `left_upper_arm_link`, `right_foot_link`
- **Sensor frames**: `camera_link`, `imu_link`
- **End-effector frames**: `left_hand_frame`, `right_gripper_frame`

## Kinematic Relationships

### Forward Kinematics

Forward kinematics calculates the position of end-effectors based on joint angles:

```python
# Example forward kinematics using tf2
import rclpy
from tf2_ros import TransformListener, Buffer
from geometry_msgs.msg import TransformStamped

class ForwardKinematicsNode(Node):
    def __init__(self):
        super().__init__('forward_kinematics_node')
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)

    def get_end_effector_position(self, target_frame, source_frame):
        """Get position of target frame relative to source frame"""
        try:
            transform = self.tf_buffer.lookup_transform(
                source_frame,
                target_frame,
                rclpy.time.Time()
            )
            return transform.transform.translation
        except Exception as e:
            self.get_logger().error(f'Could not get transform: {e}')
            return None
```

### Transform Chains

In URDF, transforms are chained from parent to child:

```xml
<!-- Example transform chain -->
<joint name="torso_to_head" type="revolute">
  <parent link="base_link"/>
  <child link="head"/>
  <origin xyz="0 0 0.5" rpy="0 0 0"/> <!-- Head is 0.5m above base -->
</joint>
```

## Practical Implementation

### Creating a Simple Arm Chain

```xml
<?xml version="1.0"?>
<robot name="simple_arm">
  <!-- Shoulder (base of arm) -->
  <link name="shoulder_link">
    <visual>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Upper arm -->
  <link name="upper_arm_link">
    <visual>
      <geometry>
        <cylinder length="0.4" radius="0.04"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Lower arm -->
  <link name="lower_arm_link">
    <visual>
      <geometry>
        <cylinder length="0.4" radius="0.03"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="0.8"/>
      <inertia ixx="0.008" ixy="0" ixz="0" iyy="0.008" iyz="0" izz="0.0008"/>
    </inertial>
  </link>

  <!-- Hand/End-effector -->
  <link name="hand_link">
    <visual>
      <geometry>
        <box size="0.1 0.05 0.05"/>
      </geometry>
      <material name="yellow">
        <color rgba="1 1 0 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="0.2"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Shoulder joint -->
  <joint name="shoulder_joint" type="revolute">
    <parent link="shoulder_link"/>
    <child link="upper_arm_link"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2.0"/>
  </joint>

  <!-- Elbow joint -->
  <joint name="elbow_joint" type="revolute">
    <parent link="upper_arm_link"/>
    <child link="lower_arm_link"/>
    <origin xyz="0 0 0.4" rpy="0 0 0"/> <!-- 0.4m from shoulder -->
    <axis xyz="0 1 0"/>
    <limit lower="0" upper="2.356" effort="50" velocity="2.0"/>
  </joint>

  <!-- Wrist joint -->
  <joint name="wrist_joint" type="revolute">
    <parent link="lower_arm_link"/>
    <child link="hand_link"/>
    <origin xyz="0 0 0.4" rpy="0 0 0"/> <!-- 0.4m from elbow -->
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="30" velocity="2.0"/>
  </joint>
</robot>
```

## Coordinate Frame Transformations

### Understanding Origin and RPY

The `origin` tag specifies position and orientation:

```xml
<origin xyz="1.0 2.0 3.0" rpy="0.1 0.2 0.3"/>
```

- **xyz**: Position in parent's coordinate system (meters)
- **rpy**: Roll, Pitch, Yaw rotations (radians)
  - **Roll**: Rotation around X-axis
  - **Pitch**: Rotation around Y-axis
  - **Yaw**: Rotation around Z-axis

### Common Transform Patterns

```xml
<!-- Vertical joint (like hip to knee) -->
<joint name="hip_to_knee" type="revolute">
  <parent link="upper_leg"/>
  <child link="lower_leg"/>
  <origin xyz="0 0 -0.4" rpy="0 0 0"/> <!-- 0.4m down -->
</joint>

<!-- Horizontal joint (like shoulder to elbow) -->
<joint name="shoulder_to_elbow" type="revolute">
  <parent link="upper_arm"/>
  <child link="lower_arm"/>
  <origin xyz="0 0 0.3" rpy="0 0 0"/> <!-- 0.3m along arm -->
</joint>
```

## Humanoid-Specific Challenges

### Balance and Stability

Humanoid robots must maintain balance, which affects joint and link design:

- **Low center of mass**: Heavier base links
- **Wide stance**: Appropriately positioned leg links
- **Ankle compliance**: Flexible foot joints for balance

### Redundancy

Humanoid robots often have redundant degrees of freedom:

- **Multiple solutions**: Same end-effector position can be achieved in multiple ways
- **Optimization**: Choose configurations that avoid singularities and joint limits
- **Obstacle avoidance**: Use redundancy to navigate around obstacles

## Tools for Frame Analysis

### TF Tree Visualization

```bash
# View the transform tree
ros2 run tf2_tools view_frames

# Monitor transforms
ros2 run tf2_ros tf2_echo base_link left_hand_link
```

### Forward Kinematics Tools

```python
import rclpy
from moveit_msgs.srv import GetPositionFK
from moveit_msgs.msg import RobotState
from sensor_msgs.msg import JointState

class FKClient(Node):
    def __init__(self):
        super().__init__('fk_client')
        self.cli = self.create_client(GetPositionFK, 'compute_fk')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('FK service not available...')

    def get_pose(self, link_name, joint_positions):
        """Get pose of link given joint positions"""
        req = GetPositionFK.Request()
        req.header.frame_id = 'base_link'
        req.fk_link_names = [link_name]

        # Set joint positions
        robot_state = RobotState()
        joint_state = JointState()
        joint_state.name = ['joint1', 'joint2', 'joint3']  # Example
        joint_state.position = joint_positions
        robot_state.joint_state = joint_state
        req.robot_state = robot_state

        future = self.cli.call_async(req)
        rclpy.spin_until_future_complete(self, future)
        return future.result()
```

## Best Practices

### 1. Consistent Naming

Use clear, consistent naming conventions:
- `left_upper_arm_link` rather than `larm`
- `right_foot_frame` rather than `rf`

### 2. Realistic Dimensions

Ensure link dimensions reflect the actual robot:
- Check CAD models or measurements
- Verify center of mass positions
- Validate mass properties

### 3. Proper Joint Limits

Set realistic joint limits:
- Match physical robot constraints
- Include safety margins
- Consider control requirements

### 4. Adequate Inertial Properties

Provide accurate inertial properties:
- Use physics formulas for basic shapes
- Consider actual mass distribution
- Validate with simulation

## Summary

Links, joints, and coordinate frames form the foundation of humanoid robot modeling in URDF. Understanding their relationships is crucial for:

- **Simulation**: Accurate physics and collision detection
- **Control**: Proper kinematic calculations
- **Visualization**: Correct robot display
- **Navigation**: Understanding robot configuration

The proper use of these components enables humanoid robots to move naturally and perform complex tasks while maintaining stability and safety.

## Navigation

- **Previous**: [URDF Structure for Humanoid Robots](./urdf-structure.md)
- **Next**: [Simulation and Control Preparation](./simulation-control.md)
- **Up**: [Chapter 3](./index.md)