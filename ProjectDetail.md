# Project Overview: Secure Cloud-Based Document Management Portal

## 1. Project Description
This project is a dual-purpose application designed to fulfill two lab requirements:
* **FSD-II Aspect (Project #33):** A Secure File Sharing & Document Management System built to protect digital documents and ensure secure file handling. 
* **Cloud Aspect (Project #20):** A Secure File Upload Portal that utilizes AWS infrastructure (S3 and EC2) to implement secure file transfer mechanisms. 

The system allows users to securely upload, manage, and share documents in a cloud environment using industry-standard security protocols. [cite: 4, 10]

---

## 2. Technology Stack & Requirements

### Frontend (Full Stack Development-II)
* **Framework:** React.js 
* **Styling:** CSS / Material UI (UI library)
* **Communication:** Axios for API requests to the Spring Boot backend 

### Backend (Full Stack Development-II)
* **Framework:** Spring Boot 
* **Security:** JSON Web Tokens (JWT) for secure authentication and role-based access 
* **API Architecture:** RESTful web services 

### Infrastructure (Cloud Computing)
* **Storage:** AWS S3 (Simple Storage Service) for document hosting 
* **Compute:** AWS EC2 (Elastic Compute Cloud) for application hosting and deployment 
* **Security:** AWS S3 Pre-signed URLs to ensure secure, temporary access for uploads and downloads 

---

## 3. Project Objectives
* **FSD Objective:** To protect digital documents through a robust, secure document management system. 
* **Cloud Objective:** To implement a secure file transfer mechanism using cloud-native services. 
* **Integrated Goal:** To build a functional web portal where the frontend/backend logic resides in Spring Boot/React while the storage and availability are managed via AWS. [cite: 4, 10]

---

## 4. Key Features & Outcomes
* **Secure Authentication:** Implementation of JWT to verify user identity before file access. 
* **Cloud-Native Storage:** Direct integration with AWS S3, bypassing local server storage for better scalability. 
* **Secure Access Control:** Use of AWS Pre-signed URLs to prevent unauthorized direct access to the S3 bucket. 
* **Public Accessibility:** Deployment on an AWS EC2 instance, making the portal accessible via a public IP. 
* **Targeted Outcome:** A fully secure, functional cloud-based file handling and management system. [cite: 4, 10]