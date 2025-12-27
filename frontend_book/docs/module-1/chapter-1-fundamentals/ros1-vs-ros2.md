---
title: "ROS 2 vs ROS 1: Humanoid-relevant Differences"
description: "Key differences between ROS 1 and ROS 2 that are relevant to humanoid robotics"
sidebar_position: 4
tags: [architecture, comparison, ros1, ros2, migration]
difficulty: beginner
estimatedReadingTime: 15
---

# ROS 2 vs ROS 1: Humanoid-relevant Differences

This section covers the key differences between ROS 1 and ROS 2 that are particularly relevant to humanoid robotics applications. Understanding these differences is crucial for developers transitioning from ROS 1 or choosing between the two for new humanoid robotics projects.

## Architectural Differences

### Communication Layer

**ROS 1**:
- Uses a centralized ROS Master for name resolution
- Relies on TCPROS and UDPROS for communication
- Single-threaded callback model by default

**ROS 2**:
- Uses DDS (Data Distribution Service) as the underlying communication layer
- Decentralized architecture with no single point of failure
- Multi-threaded execution model with configurable executors

### Impact on Humanoid Robotics

The decentralized nature of ROS 2 is particularly beneficial for humanoid robots:

- **Robustness**: No single point of failure in communication
- **Scalability**: Better support for complex multi-processor humanoid systems
- **Real-time performance**: DDS provides better real-time capabilities

## Quality of Service (QoS) Settings

### ROS 1 Limitations

ROS 1 had limited control over communication behavior:

```python
# ROS 1 - Limited QoS control
pub = rospy.Publisher('topic_name', MessageType, queue_size=10)
sub = rospy.Subscriber('topic_name', MessageType, callback)
```

### ROS 2 Enhanced QoS

ROS 2 provides extensive QoS configuration:

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy

# Configurable QoS for different use cases
qos_profile = QoSProfile(
    depth=10,
    reliability=ReliabilityPolicy.RELIABLE,  # or BEST_EFFORT
    durability=DurabilityPolicy.VOLATILE,    # or TRANSIENT_LOCAL
)
```

### Humanoid Robotics Applications

Different QoS settings are crucial for various humanoid systems:

- **Joint control**: RELIABLE + low depth for immediate response
- **Sensor data**: BEST_EFFORT + appropriate depth for high-frequency streams
- **Configuration data**: TRANSIENT_LOCAL for late-joining nodes

## Execution Model

### ROS 1 Single-threaded Model

```python
# ROS 1 - Single-threaded spin
rospy.init_node('robot_controller')
rospy.spin()  # Single-threaded execution
```

### ROS 2 Multi-threaded Model

```python
# ROS 2 - Multi-threaded execution
rclpy.init()
executor = MultiThreadedExecutor()
executor.add_node(node)
executor.spin()  # Multi-threaded execution
```

### Benefits for Humanoid Robotics

- **Parallel processing**: Multiple control loops can run concurrently
- **Responsiveness**: Critical systems aren't blocked by slower processes
- **Resource utilization**: Better use of multi-core processors in humanoid platforms

## Package and Build System

### ROS 1: catkin

ROS 1 used catkin build system with CMakeLists.txt and package.xml:

```cmake
# CMakeLists.txt for ROS 1
find_package(catkin REQUIRED COMPONENTS
  rospy
  std_msgs
)
```

### ROS 2: ament

ROS 2 uses ament build system with similar but updated structure:

```python
# setup.py for ROS 2 Python packages
from setuptools import setup
from ament_index_python.packages import get_package_share_directory
```

## Lifecycle Management

### ROS 1: Simple Node Lifecycle

In ROS 1, nodes had simple start-stop behavior:

```python
# ROS 1 - Simple lifecycle
rospy.init_node('robot_node')
# Node runs until shutdown
```

### ROS 2: Advanced Lifecycle

ROS 2 provides more sophisticated lifecycle management:

```python
from lifecycle_py import LifecycleNode
from lifecycle_msgs.msg import Transition

class RobotControllerLifecycle(LifecycleNode):
    def __init__(self):
        super().__init__('robot_controller_lifecycle')

    def on_configure(self, state):
        # Configuration logic
        return TransitionCallbackReturn.SUCCESS
```

### Benefits for Humanoid Robotics

- **Graceful startup**: Ensure all systems are ready before operation
- **Safe shutdown**: Properly stop all actuators and save state
- **Mode management**: Switch between different operational modes

## Time and Transform Management

### ROS 1: tf

ROS 1 used tf for transform management:

```python
import tf
listener = tf.TransformListener()
```

### ROS 2: tf2

ROS 2 uses tf2 with improved performance and features:

```python
from tf2_ros import TransformListener, Buffer
from tf2_ros import TransformBroadcaster

self.tf_buffer = Buffer()
self.tf_listener = TransformListener(self.tf_buffer, self)
```

### Humanoid-specific Considerations

- **Multi-frame tracking**: Better support for complex humanoid kinematics
- **Performance**: Improved transform lookup performance
- **Thread safety**: Better handling of concurrent transform access

## Security Features

### ROS 1: Limited Security

ROS 1 had limited built-in security features, relying on network-level security.

### ROS 2: DDS Security

ROS 2 leverages DDS security features:

- **Authentication**: Verify node identity
- **Encryption**: Encrypt communication
- **Access control**: Control node permissions

### Relevance to Humanoid Robotics

- **Safety**: Secure communication for safety-critical systems
- **Privacy**: Protect sensitive robot data
- **Robustness**: Prevent unauthorized access to robot controls

## Migration Considerations

### Code Changes Required

```python
# ROS 1
import rospy
rospy.init_node('node_name')

# ROS 2
import rclpy
from rclpy.node import Node
rclpy.init()
```

### Data Type Changes

- **Time**: `rospy.Time` → `builtin_interfaces.msg.Time`
- **Duration**: `rospy.Duration` → `builtin_interfaces.msg.Duration`
- **Parameters**: New parameter system with type safety

## Performance Considerations

### Real-time Performance

- **ROS 1**: Limited real-time capabilities
- **ROS 2**: Better real-time support through DDS

### Resource Usage

- **ROS 1**: Lower overhead for simple systems
- **ROS 2**: Higher overhead but better scalability and features

## Ecosystem and Tools

### ROS 1 Tools

- rqt: GUI tools for monitoring and debugging
- rosbag: Data logging and playback
- rosrun: Node execution

### ROS 2 Tools

- rqt: Updated for ROS 2 compatibility
- ros2 bag: New bag format and tools
- ros2 run: Updated command structure

## Best Practices for Humanoid Robotics

### When to Use ROS 2

- **New humanoid projects**: Start with ROS 2 for better long-term support
- **Real-time requirements**: ROS 2's DDS provides better real-time capabilities
- **Complex systems**: Multi-processor humanoid robots benefit from ROS 2 architecture
- **Security needs**: Safety-critical humanoid applications require ROS 2 security

### Migration Strategy

If migrating from ROS 1:

1. **Evaluate requirements**: Assess if ROS 2 features are needed
2. **Plan incrementally**: Migrate components gradually
3. **Update dependencies**: Ensure all packages support ROS 2
4. **Test thoroughly**: Validate real-time performance on target hardware

## Summary

ROS 2 represents a significant evolution from ROS 1, particularly beneficial for humanoid robotics:

- Enhanced real-time capabilities through DDS
- Improved system architecture with better fault tolerance
- Advanced QoS settings for different communication needs
- Better security features for safety-critical applications
- More sophisticated lifecycle management

For humanoid robotics applications, ROS 2's architectural improvements provide the foundation for more robust, real-time capable, and scalable robot systems.

## Navigation

- **Previous**: [DDS-based Communication and Real-time Constraints](./dds-communication.md)
- **Next**: [Chapter 2 - Python Agents to Robot Control](../chapter-2-python-agents/index.md)
- **Up**: [Chapter 1](./index.md)