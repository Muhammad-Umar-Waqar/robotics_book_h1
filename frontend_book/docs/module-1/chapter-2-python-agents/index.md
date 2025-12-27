---
title: Chapter 2 - Python Agents to Robot Control
description: Connecting Python-based AI agents to physical robot controllers using rclpy
sidebar_position: 5
---

# Chapter 2: Python Agents to Robot Control (rclpy)

This chapter focuses on connecting Python-based AI agents to physical robot controllers using the ROS 2 Python client library (rclpy). You'll learn how to bridge AI decision logic to motor controllers and understand the complete message flow from perception → decision → actuation.

## Learning Objectives

By the end of this chapter, you will be able to:
- Implement Python ROS 2 nodes using rclpy that can successfully communicate with robot controllers
- Connect perception systems through AI decision logic to actuation, ensuring commands flow correctly from perception → decision → actuation
- Implement the bridge between AI and controllers so the robot responds appropriately to AI-generated commands

## Chapter Structure

This chapter is organized into three main sections:

1. [rclpy Basics](./rclpy-basics.md) - Understanding the Python client library for ROS 2
2. [AI to Robot Bridge](./ai-robot-bridge.md) - Connecting AI decision logic to physical controllers
3. [Perception to Actuation Flow](./perception-decision-actuation.md) - Complete message flow implementation

## Prerequisites

Before starting this chapter, you should have:
- Completed Chapter 1: ROS 2 Architecture Fundamentals
- Basic understanding of Python programming
- Familiarity with AI/ML concepts
- Understanding of basic robotics concepts

## Target Audience

This chapter is designed for AI engineers who want to connect their Python-based AI agents to physical robot controllers using rclpy, and for software developers looking to implement the bridge between AI decision logic and motor controllers.

## Real-world Applications

The concepts in this chapter apply to:
- Autonomous robot control systems
- AI-driven manipulation tasks
- Humanoid robot behavior systems
- Multi-agent robotic systems

## Next Steps

After completing this chapter, you'll understand how to connect AI agents to robot controllers. The next chapter will build on this foundation by exploring how to model humanoid robots using URDF.

## Navigation

- **Previous**: [Chapter 1 - ROS 2 Architecture Fundamentals](../chapter-1-fundamentals/ros1-vs-ros2.md)
- **Next**: [rclpy Basics](./rclpy-basics.md)
- **Up**: [Module 1](../index.md)