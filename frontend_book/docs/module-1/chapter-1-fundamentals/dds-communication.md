---
title: DDS-based Communication and Real-time Constraints
description: Understanding how DDS affects real-time communication in humanoid robotics
sidebar_position: 3
tags: [architecture, dds, real-time, communication, qos]
difficulty: intermediate
estimatedReadingTime: 12
---

# DDS-based Communication and Real-time Constraints

This section explores how Data Distribution Service (DDS) enables real-time communication in ROS 2, with a focus on the implications for humanoid robotics applications.

## What is DDS?

Data Distribution Service (DDS) is a middleware protocol and API standard for distributed real-time systems. In ROS 2, DDS serves as the underlying communication layer, providing:

- **Data-centricity**: Communication is based on data rather than communication endpoints
- **Quality of Service (QoS)**: Configurable policies for reliability, latency, and resource usage
- **Real-time capabilities**: Deterministic behavior for time-critical applications
- **Scalability**: Support for large numbers of nodes and data streams

## DDS in Humanoid Robotics

Humanoid robots have unique real-time communication requirements due to their complex sensorimotor systems. DDS addresses these through:

### Real-time Performance Requirements

Humanoid robotics demands specific real-time performance characteristics:

- **Joint control**: 100-1000 Hz update rates for stable control
- **Balance systems**: Sub-millisecond latency requirements
- **Sensor fusion**: Synchronized data from multiple sensors
- **Safety systems**: Immediate response to emergency conditions

### QoS Profiles for Robotics

ROS 2 provides predefined QoS profiles optimized for robotics applications:

#### Sensor Data (High Frequency)

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy

sensor_qos = QoSProfile(
    depth=10,
    reliability=ReliabilityPolicy.BEST_EFFORT,
    durability=DurabilityPolicy.VOLATILE,
)
```

#### Critical Control Data

```python
control_qos = QoSProfile(
    depth=1,
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.VOLATILE,
)
```

#### Configuration Data

```python
config_qos = QoSProfile(
    depth=1,
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.TRANSIENT_LOCAL,
)
```

## Real-time Constraints in Humanoid Systems

### Control Loop Timing

Humanoid robots require precise timing for stable operation:

- **High-level planning**: 1-10 Hz for path planning and behavior selection
- **Mid-level control**: 50-100 Hz for trajectory generation and balance
- **Low-level control**: 100-1000 Hz for joint position and force control

### Latency Requirements

Different systems have different latency tolerances:

- **Visual feedback**: 50-100ms (acceptable for most applications)
- **Balance control**: &lt;10ms (critical for stability)
- **Collision avoidance**: &lt;5ms (safety-critical)
- **Emergency stops**: &lt;1ms (critical safety requirement)

## DDS Implementation Considerations

### Memory Management

DDS implementations in resource-constrained humanoid platforms must consider:

- **Memory allocation**: Avoid dynamic allocation in real-time loops
- **Buffer management**: Pre-allocate message buffers when possible
- **Data serialization**: Optimize for speed and memory usage

### Network Topology

For humanoid robots, consider:

- **Local communication**: Use shared memory transport when available
- **Wireless links**: Account for potential latency and packet loss
- **Multi-robot systems**: Network partitioning and discovery mechanisms

## QoS Configuration for Humanoid Robotics

### Joint State Communication

```python
# High-frequency joint state updates
joint_state_qos = QoSProfile(
    depth=1,  # Only keep most recent message
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.VOLATILE,
    deadline=Duration(seconds=0, nanoseconds=10000000),  # 10ms deadline
)
```

### Sensor Data Streams

```python
# Camera and sensor data with best-effort delivery
sensor_qos = QoSProfile(
    depth=5,
    reliability=ReliabilityPolicy.BEST_EFFORT,
    durability=DurabilityPolicy.VOLATILE,
    liveliness=LivelinessPolicy.AUTOMATIC,
    lifespan=Duration(seconds=1),
)
```

### Safety-Critical Communication

```python
# Emergency stop and safety-related messages
safety_qos = QoSProfile(
    depth=1,
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.VOLATILE,
    deadline=Duration(seconds=0, nanoseconds=1000000),  # 1ms deadline
    lifespan=Duration(seconds=0, nanoseconds=100000000),  # 100ms lifespan
)
```

## Performance Optimization Strategies

### Message Design

- **Minimize message size**: Use efficient data structures
- **Batch related data**: Combine related information in single messages
- **Use appropriate data types**: Avoid unnecessary precision

### Communication Patterns

- **Fan-out for sensors**: One publisher, multiple subscribers
- **Hierarchical control**: Coordinated control loops at different levels
- **Event-driven updates**: Update only when significant changes occur

## Challenges in Humanoid Applications

### Resource Constraints

Humanoid robots often have limited computational resources:

- **CPU limitations**: Shared processing between control and perception
- **Memory constraints**: Limited RAM for message buffering
- **Power considerations**: Communication efficiency affects battery life

### System Integration

- **Multiple subsystems**: Coordination between different robot capabilities
- **Timing synchronization**: Coordinating across different control loops
- **Fault tolerance**: Handling communication failures gracefully

## Best Practices

1. **Profile your system**: Measure actual timing and resource usage
2. **Use appropriate QoS**: Match QoS settings to application requirements
3. **Monitor performance**: Implement monitoring for real-time metrics
4. **Plan for failure**: Design systems to handle communication issues
5. **Test under load**: Validate performance under realistic conditions

## Summary

DDS provides the real-time communication foundation that makes ROS 2 suitable for humanoid robotics. By understanding and properly configuring QoS settings, developers can create robust, real-time capable robot systems that meet the demanding requirements of humanoid platforms.

## Navigation

- **Previous**: [Nodes, Topics, Services, and Actions](./nodes-topics-services.md)
- **Next**: [ROS 2 vs ROS 1: Humanoid-relevant Differences](./ros1-vs-ros2.md)
- **Up**: [Chapter 1](./index.md)