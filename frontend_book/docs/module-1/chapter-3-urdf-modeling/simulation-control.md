---
title: Simulation and Control Preparation
description: Preparing humanoid robot models for simulation and control applications
sidebar_position: 12
tags: [simulation, control, gazebo, urdf, ros2_control]
difficulty: advanced
estimatedReadingTime: 20
---

# Simulation and Control Preparation

This section covers preparing humanoid robot models for simulation and control applications, including setup for physics simulation, control interfaces, and integration with ROS 2 systems.

## Simulation Setup

### Physics Simulation Requirements

For humanoid robots to be accurately simulated, several requirements must be met:

1. **Realistic Mass Properties**: Accurate mass, center of mass, and inertia values
2. **Proper Joint Limits**: Realistic ranges of motion for each joint
3. **Collision Models**: Accurate collision geometry for physics interactions
4. **Dynamics Properties**: Appropriate damping and friction values

### Gazebo Integration

Gazebo is the primary physics simulator for ROS 2. To integrate your humanoid model:

```xml
<?xml version="1.0"?>
<robot name="humanoid_for_gazebo" xmlns:xacro="http://www.ros.org/wiki/xacro">

  <!-- Include Gazebo-specific elements -->
  <gazebo>
    <plugin name="gazebo_ros_control" filename="libgazebo_ros_control.so">
      <robotNamespace>/humanoid</robotNamespace>
    </plugin>
  </gazebo>

  <!-- Link with Gazebo properties -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.2 0.3 0.5"/>
      </geometry>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.3 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="15.0"/>
      <inertia ixx="0.8" ixy="0" ixz="0" iyy="0.6" iyz="0" izz="0.4"/>
    </inertial>
  </link>

  <!-- Gazebo-specific properties for this link -->
  <gazebo reference="torso">
    <material>Gazebo/Blue</material>
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <self_collide>true</self_collide>
    <gravity>true</gravity>
  </gazebo>

</robot>
```

### Transmission Elements

For control interfaces, transmission elements define how actuators connect to joints:

```xml
<transmission name="left_hip_trans">
  <type>transmission_interface/SimpleTransmission</type>
  <joint name="left_hip_joint">
    <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
  </joint>
  <actuator name="left_hip_motor">
    <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    <mechanicalReduction>1</mechanicalReduction>
  </actuator>
</transmission>
```

### Control Interface Types

Different control interfaces are available for humanoid robots:

1. **PositionJointInterface**: Control joint positions
2. **VelocityJointInterface**: Control joint velocities
3. **EffortJointInterface**: Control joint torques/forces
4. **MultiDOFJointInterface**: Control 6-DOF joints

```xml
<!-- Example with multiple interface types -->
<transmission name="left_arm_trans">
  <type>transmission_interface/SimpleTransmission</type>
  <joint name="left_shoulder_joint">
    <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
  </joint>
  <actuator name="left_shoulder_actuator">
    <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    <mechanicalReduction>1</mechanicalReduction>
  </actuator>
</transmission>
```

## Control Configuration

### Joint State Publisher

To publish joint states for visualization and feedback:

```xml
<node name="joint_state_publisher" pkg="joint_state_publisher" exec="joint_state_publisher" output="screen">
  <param name="use_gui" value="false"/>
  <param name="rate" value="50"/>
</node>
```

### Robot State Publisher

To publish the robot's forward kinematics:

```xml
<node name="robot_state_publisher" pkg="robot_state_publisher" exec="robot_state_publisher" output="screen">
  <param name="publish_frequency" value="50.0"/>
</node>
```

### Controller Configuration

Create a controller configuration file (`controllers.yaml`):

```yaml
controller_manager:
  ros__parameters:
    update_rate: 100  # Hz

    humanoid_controller:
      type: position_controllers/JointTrajectoryController

humanoid_controller:
  ros__parameters:
    joints:
      - left_hip_joint
      - left_knee_joint
      - left_ankle_joint
      - right_hip_joint
      - right_knee_joint
      - right_ankle_joint
      - left_shoulder_joint
      - left_elbow_joint
      - right_shoulder_joint
      - right_elbow_joint

    interface_name: position
```

## Launch Files for Simulation

### Basic Simulation Launch

Create a launch file to start the simulation:

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory
import os

def generate_launch_description():
    # Get URDF file path
    urdf_file = os.path.join(
        get_package_share_directory('humanoid_description'),
        'urdf',
        'humanoid.urdf'
    )

    with open(urdf_file, 'r') as infp:
        robot_desc = infp.read()

    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='true')

    # Robot state publisher
    robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        output='screen',
        parameters=[{
            'use_sim_time': use_sim_time,
            'robot_description': robot_desc
        }]
    )

    # Joint state publisher
    joint_state_publisher = Node(
        package='joint_state_publisher',
        executable='joint_state_publisher',
        name='joint_state_publisher',
        output='screen',
        parameters=[{'use_sim_time': use_sim_time}]
    )

    # Gazebo
    gazebo = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=[
            '-entity', 'humanoid_robot',
            '-topic', 'robot_description',
            '-x', '0', '-y', '0', '-z', '1.0'
        ],
        output='screen'
    )

    return LaunchDescription([
        robot_state_publisher,
        joint_state_publisher,
        gazebo
    ])
```

### Control Launch

Create a launch file for controllers:

```python
from launch import LaunchDescription
from launch.actions import RegisterEventHandler
from launch.event_handlers import OnProcessStart
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    # Controller manager
    controller_manager = Node(
        package='controller_manager',
        executable='ros2_control_node',
        parameters=[
            PathJoinSubstitution([
                FindPackageShare('humanoid_control'),
                'config',
                'controllers.yaml'
            ])
        ],
        output='both'
    )

    # Spawn controller
    spawn_controller = Node(
        package='controller_manager',
        executable='spawner.py',
        arguments=['humanoid_controller'],
        output='screen'
    )

    # Connect spawning to controller manager startup
    spawn_controller_event = RegisterEventHandler(
        OnProcessStart(
            target_action=controller_manager,
            on_start=[spawn_controller],
        )
    )

    return LaunchDescription([
        controller_manager,
        spawn_controller_event
    ])
```

## ROS 2 Control for Humanoid Robots

### Joint Trajectory Controllers

For humanoid robots, joint trajectory controllers are commonly used:

```yaml
# controllers.yaml
humanoid_joint_trajectory_controller:
  ros__parameters:
    type: joint_trajectory_controller/JointTrajectoryController
    joints:
      - left_hip_joint
      - left_knee_joint
      - left_ankle_joint
      - right_hip_joint
      - right_knee_joint
      - right_ankle_joint
      - left_shoulder_joint
      - left_elbow_joint
      - right_shoulder_joint
      - right_elbow_joint
      - neck_joint

    command_interfaces:
      - position

    state_interfaces:
      - position
      - velocity
```

### Using Controllers in Code

```python
import rclpy
from rclpy.node import Node
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from builtin_interfaces.msg import Duration

class HumanoidController(Node):
    def __init__(self):
        super().__init__('humanoid_controller')

        # Publisher for joint trajectories
        self.trajectory_pub = self.create_publisher(
            JointTrajectory,
            '/humanoid_controller/joint_trajectory',
            10
        )

        # Timer for control loop
        self.control_timer = self.create_timer(0.01, self.control_loop)  # 100Hz

        # Define joint names for the humanoid
        self.joint_names = [
            'left_hip_joint', 'left_knee_joint', 'left_ankle_joint',
            'right_hip_joint', 'right_knee_joint', 'right_ankle_joint',
            'left_shoulder_joint', 'left_elbow_joint',
            'right_shoulder_joint', 'right_elbow_joint',
            'neck_joint'
        ]

    def send_trajectory(self, positions, duration_sec=1.0):
        """Send a joint trajectory command"""
        trajectory = JointTrajectory()
        trajectory.joint_names = self.joint_names

        point = JointTrajectoryPoint()
        point.positions = positions
        point.velocities = [0.0] * len(positions)
        point.accelerations = [0.0] * len(positions)
        point.time_from_start = Duration(sec=duration_sec, nanosec=0)

        trajectory.points = [point]
        self.trajectory_pub.publish(trajectory)

    def control_loop(self):
        """Main control loop"""
        # Example: move to home position
        home_positions = [0.0] * len(self.joint_names)
        self.send_trajectory(home_positions, duration_sec=0.5)
```

## Simulation-Specific Considerations

### Physics Parameters

For humanoid robots, specific physics parameters are important:

```xml
<gazebo reference="left_foot_link">
  <mu1>0.8</mu1>  <!-- High friction for stable walking -->
  <mu2>0.8</mu2>
  <kp>1000000.0</kp>  <!-- High stiffness -->
  <kd>100.0</kd>      <!-- Damping -->
  <max_contacts>10</max_contacts>
  <fdir1>1 0 0</fdir1>  <!-- Friction direction -->
</gazebo>
```

### Self-Collision

For humanoid robots with many degrees of freedom:

```xml
<link name="left_upper_arm">
  <!-- ... other elements ... -->
</link>

<gazebo reference="left_upper_arm">
  <self_collide>true</self_collide>  <!-- Enable self-collision -->
</gazebo>
```

### Gravity and Balance

Humanoid robots need to handle gravity properly:

```xml
<gazebo>
  <gravity>0 0 -9.8</gravity>  <!-- Standard gravity -->
</gazebo>

<!-- For links that should ignore gravity (e.g., sensors) -->
<gazebo reference="imu_link">
  <gravity>false</gravity>
</gazebo>
```

## Control Strategies for Humanoid Robots

### Walking Pattern Generation

```python
import numpy as np

class WalkingController:
    def __init__(self, node):
        self.node = node
        self.trajectory_pub = node.create_publisher(
            JointTrajectory,
            '/humanoid_controller/joint_trajectory',
            10
        )

    def generate_walk_trajectory(self, step_length, step_height, step_time):
        """Generate a walking trajectory"""
        # Simplified walking pattern generation
        # In practice, this would use more sophisticated algorithms
        # like ZMP (Zero Moment Point) or Capture Point methods

        # Define keyframes for walking
        keyframes = self.create_walk_keyframes(step_length, step_height)

        # Create trajectory message
        trajectory = JointTrajectory()
        trajectory.joint_names = self.node.joint_names

        for i, keyframe in enumerate(keyframes):
            point = JointTrajectoryPoint()
            point.positions = keyframe['positions']
            point.velocities = [0.0] * len(keyframe['positions'])
            point.accelerations = [0.0] * len(keyframe['positions'])

            # Calculate time from start
            time_from_start = Duration(
                sec=int(i * step_time),
                nanosec=int((i * step_time - int(i * step_time)) * 1e9)
            )
            point.time_from_start = time_from_start

            trajectory.points.append(point)

        return trajectory

    def create_walk_keyframes(self, step_length, step_height):
        """Create keyframes for walking motion"""
        # This is a simplified example
        # Real walking generation is much more complex
        keyframes = []

        # Initial position (standing)
        keyframes.append({
            'positions': [0.0] * len(self.node.joint_names)  # Home position
        })

        # Step forward (simplified)
        # In reality, this would involve complex inverse kinematics
        step_positions = [0.0] * len(self.node.joint_names)
        # Modify positions for stepping motion
        keyframes.append({'positions': step_positions})

        return keyframes
```

### Balance Control

```python
class BalanceController:
    def __init__(self, node):
        self.node = node
        self.imu_sub = node.create_subscription(
            Imu, '/imu/data', self.imu_callback, 10
        )
        self.computed_torques_pub = node.create_publisher(
            Float64MultiArray,
            '/balance_torques',
            10
        )

        self.current_orientation = None
        self.desired_orientation = [0.0, 0.0]  # Roll, Pitch

    def imu_callback(self, msg):
        """Process IMU data for balance control"""
        # Extract roll and pitch from IMU
        orientation = msg.orientation
        # Convert quaternion to roll/pitch/yaw
        roll, pitch = self.quaternion_to_rpy(orientation)[0:2]
        self.current_orientation = [roll, pitch]

    def quaternion_to_rpy(self, quat):
        """Convert quaternion to roll-pitch-yaw"""
        import math
        # Simplified conversion (in practice, use tf2 or similar)
        w, x, y, z = quat.w, quat.x, quat.y, quat.z
        roll = math.atan2(2*(w*x + y*z), 1 - 2*(x*x + y*y))
        pitch = math.asin(2*(w*y - z*x))
        yaw = math.atan2(2*(w*z + x*y), 1 - 2*(y*y + z*z))
        return [roll, pitch, yaw]

    def compute_balance_correction(self):
        """Compute balance correction torques"""
        if self.current_orientation is None:
            return [0.0] * len(self.node.joint_names)

        # Simple PD controller for balance
        error = [
            self.desired_orientation[0] - self.current_orientation[0],
            self.desired_orientation[1] - self.current_orientation[1]
        ]

        # Compute correction torques (simplified)
        correction_torques = [
            error[0] * 100.0 + self.current_orientation[0] * 10.0,  # PD control
            error[1] * 100.0 + self.current_orientation[1] * 10.0
        ]

        # Distribute torques to appropriate joints
        # This is highly simplified - real balance control is much more complex
        torques = [0.0] * len(self.node.joint_names)
        torques[0] = correction_torques[0]  # Apply to hip joints
        torques[3] = correction_torques[1]

        return torques
```

## Debugging and Visualization

### TF Tree Monitoring

```bash
# View the transform tree
ros2 run tf2_tools view_frames

# Monitor specific transforms
ros2 run tf2_ros tf2_echo base_link left_foot_link

# Visualize in RViz
ros2 run rviz2 rviz2
```

### Joint State Monitoring

```bash
# Monitor joint states
ros2 topic echo /joint_states

# Plot joint trajectories
ros2 run rqt_plot rqt_plot
```

### Simulation Debugging

```bash
# Check controller status
ros2 control list_controllers

# Check controller configurations
ros2 control list_controller_types

# Load/unload controllers
ros2 control load_controller controller_name
ros2 control switch_controllers --activate controller_name
```

## Performance Optimization

### Reducing Simulation Load

For humanoid robots with many joints:

1. **Simplify collision geometry**: Use basic shapes instead of complex meshes
2. **Reduce update rates**: Use appropriate rates for different controllers
3. **Optimize URDF**: Remove unnecessary visual elements for simulation

```xml
<!-- Use simplified collision geometry -->
<link name="torso">
  <collision>
    <!-- Use simple box instead of complex mesh -->
    <geometry>
      <box size="0.2 0.3 0.5"/>
    </geometry>
  </collision>
</link>
```

### Control Rate Optimization

```python
# Use appropriate control rates
class OptimizedController(Node):
    def __init__(self):
        super().__init__('optimized_controller')

        # High rate for critical joints (balance)
        self.high_rate_timer = self.create_timer(0.001, self.high_rate_control)  # 1kHz

        # Medium rate for main joints
        self.medium_rate_timer = self.create_timer(0.01, self.medium_rate_control)  # 100Hz

        # Low rate for less critical joints
        self.low_rate_timer = self.create_timer(0.1, self.low_rate_control)  # 10Hz
```

## Safety Considerations

### Joint Limits

Always enforce joint limits:

```python
def enforce_joint_limits(self, positions, limits):
    """Enforce joint position limits"""
    limited_positions = []
    for pos, (lower, upper) in zip(positions, limits):
        limited_pos = max(min(pos, upper), lower)
        limited_positions.append(limited_pos)
    return limited_positions
```

### Emergency Stop

```python
class SafeController(Node):
    def __init__(self):
        super().__init__('safe_controller')

        self.emergency_stop_sub = self.create_subscription(
            Bool, '/emergency_stop', self.emergency_stop_callback, 10
        )

        self.emergency_active = False

    def emergency_stop_callback(self, msg):
        """Handle emergency stop"""
        self.emergency_active = msg.data
        if self.emergency_active:
            self.stop_robot()

    def stop_robot(self):
        """Safely stop the robot"""
        # Send zero positions to all joints
        zero_positions = [0.0] * len(self.joint_names)
        self.send_trajectory(zero_positions, duration_sec=0.1)
```

## Best Practices

### 1. Modular URDF

Organize URDF files in a modular way:

```
humanoid_description/
├── urdf/
│   ├── humanoid.urdf.xacro
│   ├── head.xacro
│   ├── arm.xacro
│   ├── leg.xacro
│   └── torso.xacro
├── meshes/
└── launch/
```

### 2. Realistic Physics

Ensure physics parameters are realistic:
- Mass values match actual robot
- Inertia values calculated from actual dimensions
- Joint limits match physical constraints

### 3. Proper Control Interfaces

Use appropriate control interfaces:
- Position control for precise positioning
- Effort control for compliant behavior
- Velocity control for smooth motion

### 4. Comprehensive Testing

Test thoroughly:
- Joint limits and singularities
- Balance and stability
- Collision detection
- Control response times

## Summary

Preparing humanoid robot models for simulation and control requires attention to:
- **Physics accuracy**: Realistic mass, inertia, and collision properties
- **Control interfaces**: Proper transmission and controller setup
- **Safety**: Emergency stops and joint limits
- **Performance**: Optimization for real-time operation
- **Verification**: Comprehensive testing in simulation before hardware deployment

Following these practices ensures that your humanoid robot model will behave realistically in simulation and can be effectively controlled in both simulated and real-world environments.

## Navigation

- **Previous**: [Links, Joints, and Coordinate Frames](./links-joints-frames.md)
- **Next**: [Module 1 Conclusion](../index.md)
- **Up**: [Chapter 3](./index.md)