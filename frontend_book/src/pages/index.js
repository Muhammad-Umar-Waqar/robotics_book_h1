import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <h1 className="hero__title">{siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/intro">
            Read the Book - 5 min ⏱️
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`Hello from ${siteConfig.title}`}
      description="Understanding ROS 2 as the middleware nervous system for humanoid robots">
      <HomepageHeader />
      <main>
        <section className={styles.features}>
          <div className="container">
            <div className="row">
              <div className="col col--4">
                <div className="text--center padding-horiz--md">
                  <h3>ROS 2 Fundamentals</h3>
                  <p>Master the core concepts of ROS 2 architecture including nodes, topics, services, and actions.</p>
                </div>
              </div>
              <div className="col col--4">
                <div className="text--center padding-horiz--md">
                  <h3>AI Integration</h3>
                  <p>Connect AI decision logic to physical controllers for intelligent robot behavior.</p>
                </div>
              </div>
              <div className="col col--4">
                <div className="text--center padding-horiz--md">
                  <h3>Digital Twins</h3>
                  <p>Learn to create and work with simulation environments using Gazebo and Unity.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.features} style={{padding: '2rem 0', backgroundColor: '#f6f6f6'}}>
          <div className="container">
            <div className="row">
              <div className="col col--12 text--center">
                <h2>Complete Learning Path</h2>
                <p>Progress through our structured modules designed for humanoid robotics development</p>
              </div>
            </div>
            <div className="row" style={{marginTop: '2rem'}}>
              <div className="col col--2">
                <div className="text--center padding-horiz--md">
                  <h4>Module 1</h4>
                  <p>ROS 2 Architecture Fundamentals</p>
                </div>
              </div>
              <div className="col col--2">
                <div className="text--center padding-horiz--md">
                  <h4>Module 2</h4>
                  <p>Digital Twin (Gazebo & Unity)</p>
                </div>
              </div>
              <div className="col col--2">
                <div className="text--center padding-horiz--md">
                  <h4>Module 3</h4>
                  <p>AI-Robot Brain (NVIDIA Isaac™)</p>
                </div>
              </div>
              <div className="col col--2">
                <div className="text--center padding-horiz--md">
                  <h4>Module 4</h4>
                  <p>Vision-Language-Action (VLA)</p>
                </div>
              </div>
              <div className="col col--2">
                <div className="text--center padding-horiz--md">
                  <h4>Module 5</h4>
                  <p>Humanoid Robot Modeling with URDF</p>
                </div>
              </div>
              <div className="col col--2">
                <div className="text--center padding-horiz--md">
                  <h4>Capstone</h4>
                  <p>Autonomous Humanoid Project</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );

}