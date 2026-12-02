# 試験範囲対応表 (SAA-C03 v1.1)

- 生成日: 2026-12-02（`scripts/build_report.py` で自動生成。手で編集しない）
- 公式試験ガイド: https://d1.awsstatic.com/training-and-certification/docs-sa-assoc/AWS-Certified-Solutions-Architect-Associate_Exam-Guide.pdf（確認日 2026-12-01）
- 対応はタスク単位で機械的に集計。Knowledge/Skills 各項目の教材との照合は下表の『キーワード照合』が目安で、**網羅の証明ではない**。

| タスク | タイトル | 教材数 | 問題数 | 状態 |
|---|---|---|---|---|
| 1.1 | AWSリソースへの安全なアクセスを設計する | 7 | 25 | OK |
| 1.2 | 安全なワークロードとアプリケーションを設計する | 6 | 50 | OK |
| 1.3 | 適切なデータセキュリティ制御を決定する | 5 | 24 | OK |
| 2.1 | スケーラブルで疎結合なアーキテクチャを設計する | 8 | 43 | OK |
| 2.2 | 高可用性・耐障害性のあるアーキテクチャを設計する | 13 | 43 | OK |
| 3.1 | 高パフォーマンス・スケーラブルなストレージを決定する | 4 | 10 | OK |
| 3.2 | 高パフォーマンスで伸縮自在なコンピューティングを設計する | 5 | 15 | OK |
| 3.3 | 高パフォーマンスなデータベースを決定する | 6 | 15 | OK |
| 3.4 | 高パフォーマンス・スケーラブルなネットワークを決定する | 7 | 20 | OK |
| 3.5 | 高パフォーマンスなデータ取り込み・変換を決定する | 3 | 19 | OK |
| 4.1 | コスト最適化されたストレージを設計する | 6 | 19 | OK |
| 4.2 | コスト最適化されたコンピューティングを設計する | 4 | 19 | OK |
| 4.3 | コスト最適化されたデータベースを設計する | 3 | 13 | OK |
| 4.4 | コスト最適化されたネットワークを設計する | 4 | 15 | OK |

## タスク別の詳細

### 1.1 AWSリソースへの安全なアクセスを設計する
_Design secure access to AWS resources._

- 教材: `les-f-shared-responsibility`(draft), `les-f-iam-basics`(draft), `les-d1-iam-users-roles-policies`(draft), `les-d1-sts-cross-account`(draft), `les-d1-multi-account`(draft), `les-d1-federation`(draft), `les-d1-resource-policies`(draft)
- 問題: 25問 (advanced:6, beginner:10, intermediate:9)
- 関連サービス: svc-artifact-audit-manager, svc-cloudtrail, svc-cognito, svc-config, svc-control-tower, svc-directory-service, svc-ec2, svc-iam, svc-iam-identity-center, svc-kms, svc-organizations, svc-ram, svc-rds, svc-s3, svc-vpc
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Access controls and management across multiple accounts
  - [knowledge] AWS federated access and identity services (for example, AWS Identity and Access Management [IAM], AWS IAM Identity Center [AWS Single Sign-On])
  - [knowledge] AWS global infrastructure (for example, Availability Zones, AWS Regions)
  - [knowledge] AWS security best practices (for example, the principle of least privilege)
  - [knowledge] The AWS shared responsibility model
  - [skills] Applying AWS security best practices to IAM users and root users (for example, multi-factor authentication [MFA])
  - [skills] Designing a flexible authorization model that includes IAM users, groups, roles, and policies
  - [skills] Designing a role-based access control strategy (for example, AWS Security Token Service [AWS STS], role switching, cross-account access)
  - [skills] Designing a security strategy for multiple AWS accounts (for example, AWS Control Tower, service control policies [SCPs])
  - [skills] Determining the appropriate use of resource policies for AWS services
  - [skills] Determining when to federate a directory service with IAM roles

### 1.2 安全なワークロードとアプリケーションを設計する
_Design secure workloads and applications._

- 教材: `les-f-network-basics`(draft), `les-d1-vpc-security-design`(draft), `les-d1-edge-protection`(draft), `les-d1-app-secrets-auth`(draft), `les-d1-secure-connections`(draft), `les-d1-threat-detection`(draft)
- 問題: 50問 (advanced:15, beginner:12, intermediate:23)
- 関連サービス: svc-acm, svc-cloudfront, svc-cognito, svc-detective, svc-direct-connect, svc-ec2, svc-ec2-auto-scaling, svc-ecr, svc-elb, svc-eventbridge, svc-global-accelerator, svc-guardduty, svc-iam, svc-inspector, svc-kms, svc-macie, svc-nat-gateway, svc-network-firewall, svc-organizations, svc-privatelink, svc-route53, svc-s3, svc-secrets-manager, svc-security-groups-nacl, svc-security-hub, svc-shield, svc-site-to-site-vpn, svc-systems-manager, svc-transit-gateway, svc-vpc, svc-vpc-endpoints, svc-waf
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Application configuration and credentials security
  - [knowledge] AWS service endpoints
  - [knowledge] Control ports, protocols, and network traffic on AWS
  - [knowledge] Secure application access
  - [knowledge] Security services with appropriate use cases (for example, Amazon Cognito, Amazon GuardDuty, Amazon Macie)
  - [knowledge] Threat vectors external to AWS (for example, DDoS, SQL injection)
  - [skills] Designing VPC architectures with security components (for example, security groups, route tables, network ACLs, NAT gateways)
  - [skills] Determining network segmentation strategies (for example, using public subnets and private subnets)
  - [skills] Integrating AWS services to secure applications (for example, AWS Shield, AWS WAF, IAM Identity Center, AWS Secrets Manager)
  - [skills] Securing external network connections to and from the AWS Cloud (for example, VPN, AWS Direct Connect)

### 1.3 適切なデータセキュリティ制御を決定する
_Determine appropriate data security controls._

- 教材: `les-f-shared-responsibility`(draft), `les-f-encryption-basics`(draft), `les-d1-kms-encryption`(draft), `les-d1-tls-acm`(draft), `les-d1-data-governance`(draft)
- 問題: 24問 (advanced:6, beginner:8, intermediate:10)
- 関連サービス: svc-acm, svc-api-gateway, svc-artifact-audit-manager, svc-backup, svc-cloudfront, svc-cloudtrail, svc-config, svc-ebs, svc-ec2, svc-elb, svc-iam, svc-kms, svc-macie, svc-organizations, svc-rds, svc-route53, svc-s3, svc-s3-glacier, svc-secrets-manager, svc-systems-manager
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Data access and governance
  - [knowledge] Data recovery
  - [knowledge] Data retention and classification
  - [knowledge] Encryption and appropriate key management
  - [skills] Aligning AWS technologies to meet compliance requirements
  - [skills] Encrypting data at rest (for example, AWS Key Management Service [AWS KMS])
  - [skills] Encrypting data in transit (for example, AWS Certificate Manager [ACM] using TLS)
  - [skills] Implementing access policies for encryption keys
  - [skills] Implementing data backups and replications
  - [skills] Implementing policies for data access, lifecycle, and protection
  - [skills] Rotating encryption keys and renewing certificates

### 2.1 スケーラブルで疎結合なアーキテクチャを設計する
_Design scalable and loosely coupled architectures._

- 教材: `les-f-global-infrastructure`(draft), `les-f-loose-coupling-stateless`(draft), `les-d2-loose-coupling-messaging`(draft), `les-d2-microservices-containers`(draft), `les-d2-serverless-patterns`(draft), `les-d2-caching-edge`(draft), `les-d2-multitier-load-balancing`(draft), `les-d2-workflow-orchestration`(draft)
- 問題: 43問 (advanced:13, beginner:13, intermediate:17)
- 関連サービス: svc-api-gateway, svc-appsync, svc-cloudfront, svc-cognito, svc-dynamodb, svc-ebs, svc-ec2, svc-ec2-auto-scaling, svc-ecr, svc-ecs, svc-efs, svc-eks, svc-elasticache, svc-elb, svc-eventbridge, svc-fargate, svc-global-accelerator, svc-iam, svc-lambda, svc-rds, svc-route53, svc-s3, svc-security-groups-nacl, svc-sns, svc-sqs, svc-step-functions, svc-vpc
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] API creation and management (for example, Amazon API Gateway, REST API)
  - [knowledge] AWS managed services with appropriate use cases (for example, AWS Transfer Family, Amazon Simple Queue Service [Amazon SQS], Secrets Manager)
  - [knowledge] Caching strategies
  - [knowledge] Design principles for microservices (for example, stateless workloads compared with stateful workloads)
  - [knowledge] Event-driven architectures
  - [knowledge] Horizontal scaling and vertical scaling
  - [knowledge] How to appropriately use edge accelerators (for example, content delivery network [CDN])
  - [knowledge] How to migrate applications into containers
  - [knowledge] Load balancing concepts (for example, Application Load Balancer)
  - [knowledge] Multi-tier architectures
  - [knowledge] Queuing and messaging concepts (for example, publish/subscribe)
  - [knowledge] Serverless technologies and patterns (for example, AWS Fargate, AWS Lambda)
  - [knowledge] Storage types with associated characteristics (for example, object, file, block)
  - [knowledge] The orchestration of containers (for example, Amazon Elastic Container Service [Amazon ECS], Amazon Elastic Kubernetes Service [Amazon EKS])
  - [knowledge] When to use read replicas
  - [knowledge] Workflow orchestration (for example, AWS Step Functions)
  - [skills] Designing event-driven, microservice, and/or multi-tier architectures based on requirements
  - [skills] Determining scaling strategies for components used in an architecture design
  - [skills] Determining the AWS services required to achieve loose coupling based on requirements
  - [skills] Determining when to use containers
  - [skills] Determining when to use serverless technologies and patterns
  - [skills] Recommending appropriate compute, storage, networking, and database technologies based on requirements
  - [skills] Using purpose-built AWS services for workloads

### 2.2 高可用性・耐障害性のあるアーキテクチャを設計する
_Design highly available and/or fault-tolerant architectures._

- 教材: `les-f-global-infrastructure`(draft), `les-f-availability-durability`(draft), `les-f-ha-fault-tolerance`(draft), `les-f-rto-rpo`(draft), `les-f-backup-basics`(draft), `les-f-disaster-recovery-basics`(draft), `les-d2-multi-az-multi-region`(draft), `les-d2-dr-strategies`(draft), `les-d2-route53-failover`(draft), `les-d2-data-durability`(draft), `les-d2-proxy-quotas-observability`(draft), `les-d2-immutable-automation`(draft), `les-d2-legacy-reliability`(draft)
- 問題: 43問 (advanced:11, beginner:13, intermediate:19)
- 関連サービス: svc-aurora, svc-backup, svc-cloudformation, svc-cloudfront, svc-cloudtrail, svc-cloudwatch, svc-dynamodb, svc-ebs, svc-ec2, svc-ec2-auto-scaling, svc-efs, svc-elastic-beanstalk, svc-elastic-disaster-recovery, svc-elasticache, svc-elb, svc-global-accelerator, svc-lambda, svc-rds, svc-rds-proxy, svc-route53, svc-s3, svc-sqs, svc-systems-manager, svc-trusted-advisor, svc-vpc, svc-xray
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] AWS global infrastructure (for example, Availability Zones, AWS Regions, Amazon Route 53)
  - [knowledge] AWS managed services with appropriate use cases (for example, Amazon Comprehend, Amazon Polly)
  - [knowledge] Basic networking concepts (for example, route tables)
  - [knowledge] Disaster recovery (DR) strategies (for example, backup and restore, pilot light, warm standby, active-active failover, recovery point objective [RPO], recovery time objective [RTO])
  - [knowledge] Distributed design patterns
  - [knowledge] Failover strategies
  - [knowledge] Immutable infrastructure
  - [knowledge] Load balancing concepts (for example, Application Load Balancer)
  - [knowledge] Proxy concepts (for example, Amazon RDS Proxy)
  - [knowledge] Service quotas and throttling (for example, how to configure the service quotas for a workload in a standby environment)
  - [knowledge] Storage options and characteristics (for example, durability, replication)
  - [knowledge] Workload visibility (for example, AWS X-Ray)
  - [skills] Determining automation strategies to ensure infrastructure integrity
  - [skills] Determining the AWS services required to provide a highly available and/or fault-tolerant architecture across AWS Regions or Availability Zones
  - [skills] Identifying metrics based on business requirements to deliver a highly available solution
  - [skills] Implementing designs to mitigate single points of failure
  - [skills] Implementing strategies to ensure the durability and availability of data (for example, backups)
  - [skills] Selecting an appropriate DR strategy to meet business requirements
  - [skills] Using AWS services that improve the reliability of legacy applications and applications not built for the cloud (for example, when application changes are not possible)
  - [skills] Using purpose-built AWS services for workloads

### 3.1 高パフォーマンス・スケーラブルなストレージを決定する
_Determine high-performing and/or scalable storage solutions._

- 教材: `les-f-storage-basics`(draft), `les-d3-s3-performance`(draft), `les-d3-ebs-volumes`(draft), `les-d3-file-hybrid-storage`(draft)
- 問題: 10問 (advanced:3, beginner:4, intermediate:3)
- 関連サービス: svc-athena, svc-backup, svc-cloudfront, svc-datasync, svc-ebs, svc-ec2, svc-efs, svc-fsx, svc-kms, svc-s3, svc-s3-glacier, svc-storage-gateway
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Hybrid storage solutions to meet business requirements
  - [knowledge] Storage services with appropriate use cases (for example, Amazon S3, Amazon Elastic File System [Amazon EFS], Amazon Elastic Block Store [Amazon EBS])
  - [knowledge] Storage types with associated characteristics (for example, object, file, block)
  - [skills] Determining storage services and configurations that meet performance demands
  - [skills] Determining storage services that can scale to accommodate future needs

### 3.2 高パフォーマンスで伸縮自在なコンピューティングを設計する
_Design high-performing and elastic compute solutions._

- 教材: `les-f-scalability-elasticity`(draft), `les-d3-ec2-instance-types`(draft), `les-d3-auto-scaling-policies`(draft), `les-d3-compute-selection`(draft), `les-d3-lambda-sizing-decoupling`(draft)
- 問題: 15問 (advanced:5, beginner:4, intermediate:6)
- 関連サービス: svc-api-gateway, svc-batch, svc-cloudwatch, svc-ebs, svc-ec2, svc-ec2-auto-scaling, svc-ecs, svc-eks, svc-elastic-beanstalk, svc-elasticache, svc-elb, svc-emr, svc-fargate, svc-lambda, svc-rds-proxy, svc-s3, svc-savings-plans-ri, svc-sqs, svc-step-functions
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] AWS compute services with appropriate use cases (for example, AWS Batch, Amazon EMR, Fargate)
  - [knowledge] Distributed computing concepts supported by AWS global infrastructure and edge services
  - [knowledge] Queuing and messaging concepts (for example, publish/subscribe)
  - [knowledge] Scalability capabilities with appropriate use cases (for example, Amazon EC2 Auto Scaling, AWS Auto Scaling)
  - [knowledge] Serverless technologies and patterns (for example, Lambda, Fargate)
  - [knowledge] The orchestration of containers (for example, Amazon ECS, Amazon EKS)
  - [skills] Decoupling workloads so that components can scale independently
  - [skills] Identifying metrics and conditions to perform scaling actions
  - [skills] Selecting the appropriate compute options and features (for example, EC2 instance types) to meet business requirements
  - [skills] Selecting the appropriate resource type and size (for example, the amount of Lambda memory) to meet business requirements

### 3.3 高パフォーマンスなデータベースを決定する
_Determine high-performing database solutions._

- 教材: `les-f-database-basics`(draft), `les-d3-rds-aurora-replicas`(draft), `les-d3-dynamodb-capacity`(draft), `les-d3-elasticache-caching`(draft), `les-d3-database-selection`(draft), `les-d3-db-migration`(draft)
- 問題: 15問 (advanced:5, beginner:4, intermediate:6)
- 関連サービス: svc-application-migration-service, svc-aurora, svc-cloudfront, svc-dms, svc-documentdb, svc-dynamodb, svc-elasticache, svc-keyspaces, svc-lambda, svc-migration-hub, svc-neptune, svc-qldb, svc-rds, svc-rds-proxy, svc-redshift, svc-timestream
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] AWS global infrastructure (for example, Availability Zones, AWS Regions)
  - [knowledge] Caching strategies and services (for example, Amazon ElastiCache)
  - [knowledge] Data access patterns (for example, read-intensive compared with write- intensive)
  - [knowledge] Database capacity planning (for example, capacity units, instance types, Provisioned IOPS)
  - [knowledge] Database connections and proxies
  - [knowledge] Database engines with appropriate use cases (for example, heterogeneous migrations, homogeneous migrations)
  - [knowledge] Database replication (for example, read replicas)
  - [knowledge] Database types and services (for example, serverless, relational compared with non-relational, in-memory)
  - [skills] Configuring read replicas to meet business requirements
  - [skills] Designing database architectures
  - [skills] Determining an appropriate database engine (for example, MySQL compared with PostgreSQL)
  - [skills] Determining an appropriate database type (for example, Amazon Aurora, Amazon DynamoDB)
  - [skills] Integrating caching to meet business requirements

### 3.4 高パフォーマンス・スケーラブルなネットワークを決定する
_Determine high-performing and/or scalable network_

- 教材: `les-f-scalability-elasticity`(draft), `les-f-network-basics`(draft), `les-d3-subnet-ip-design`(draft), `les-d3-edge-networking`(draft), `les-d3-load-balancer-selection`(draft), `les-d3-hybrid-connectivity`(draft), `les-d3-vpc-connectivity`(draft)
- 問題: 20問 (advanced:4, beginner:7, intermediate:9)
- 関連サービス: svc-acm, svc-cloudfront, svc-direct-connect, svc-ec2-auto-scaling, svc-elasticache, svc-elb, svc-global-accelerator, svc-lambda, svc-nat-gateway, svc-privatelink, svc-ram, svc-route53, svc-s3, svc-security-groups-nacl, svc-site-to-site-vpn, svc-transit-gateway, svc-vpc, svc-vpc-endpoints, svc-vpc-peering, svc-waf
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Edge networking services with appropriate use cases (for example, Amazon CloudFront, AWS Global Accelerator)
  - [knowledge] How to design network architecture (for example, subnet tiers, routing, IP addressing)
  - [knowledge] Load balancing concepts (for example, Application Load Balancer)
  - [knowledge] Network connection options (for example, AWS VPN, Direct Connect, AWS PrivateLink)
  - [skills] Creating a network topology for various architectures (for example, global, hybrid, multi-tier)
  - [skills] Determining network configurations that can scale to accommodate future needs
  - [skills] Determining the appropriate placement of resources to meet business requirements
  - [skills] Selecting the appropriate load balancing strategy

### 3.5 高パフォーマンスなデータ取り込み・変換を決定する
_Determine high-performing data ingestion and transformation_

- 教材: `les-d3-streaming-ingestion`(draft), `les-d3-data-lake-analytics`(draft), `les-d3-data-transfer`(draft)
- 問題: 19問 (advanced:7, beginner:5, intermediate:7)
- 関連サービス: svc-appflow, svc-athena, svc-datasync, svc-direct-connect, svc-dynamodb, svc-emr, svc-glue, svc-kinesis, svc-lake-formation, svc-lambda, svc-msk, svc-opensearch, svc-quicksight, svc-rds, svc-redshift, svc-s3, svc-s3-glacier, svc-snow-family, svc-sns, svc-sqs, svc-storage-gateway, svc-transfer-family
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Data analytics and visualization services with appropriate use cases (for example, Amazon Athena, AWS Lake Formation, Amazon QuickSight)
  - [knowledge] Data ingestion patterns (for example, frequency)
  - [knowledge] Data transfer services with appropriate use cases (for example, AWS DataSync, AWS Storage Gateway)
  - [knowledge] Data transformation services with appropriate use cases (for example, AWS Glue)
  - [knowledge] Secure access to ingestion access points
  - [knowledge] Sizes and speeds needed to meet business requirements
  - [knowledge] Streaming data services with appropriate use cases (for example, Amazon Kinesis)
  - [skills] Building and securing data lakes
  - [skills] Designing data streaming architectures
  - [skills] Designing data transfer solutions
  - [skills] Implementing visualization strategies
  - [skills] Selecting appropriate compute options for data processing (for example, Amazon EMR)
  - [skills] Selecting appropriate configurations for ingestion
  - [skills] Transforming data between formats (for example, .csv to .parquet)

### 4.1 コスト最適化されたストレージを設計する
_Design cost-optimized storage solutions._

- 教材: `les-f-backup-basics`(draft), `les-f-cost-basics`(draft), `les-d4-s3-storage-classes-lifecycle`(draft), `les-d4-block-file-cost`(draft), `les-d4-backup-archive-cost`(draft), `les-d4-storage-transfer-cost`(draft)
- 問題: 19問 (advanced:6, beginner:6, intermediate:7)
- 関連サービス: svc-backup, svc-budgets, svc-cloudfront, svc-cost-explorer, svc-datasync, svc-direct-connect, svc-ebs, svc-ec2, svc-efs, svc-fsx, svc-kinesis, svc-organizations, svc-pricing-calculator, svc-rds, svc-s3, svc-s3-glacier, svc-savings-plans-ri, svc-snow-family, svc-storage-gateway, svc-transfer-family, svc-trusted-advisor
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] Access options (for example, an S3 bucket with Requester Pays object storage)
  - [knowledge] AWS cost management service features (for example, cost allocation tags, multi-account billing)
  - [knowledge] AWS cost management tools with appropriate use cases (for example, AWS Cost Explorer, AWS Budgets, AWS Cost and Usage Report)
  - [knowledge] AWS storage services with appropriate use cases (for example, Amazon FSx, Amazon EFS, Amazon S3, Amazon EBS)
  - [knowledge] Backup strategies
  - [knowledge] Block storage options (for example, hard disk drive [HDD] volume types, solid state drive [SSD] volume types)
  - [knowledge] Data lifecycles
  - [knowledge] Hybrid storage options (for example, DataSync, Transfer Family, Storage Gateway)
  - [knowledge] Storage access patterns
  - [knowledge] Storage tiering (for example, cold tiering for object storage)
  - [knowledge] Storage types with associated characteristics (for example, object, file, block)
  - [skills] Designing appropriate storage strategies (for example, batch uploads to Amazon S3 compared with individual uploads)
  - [skills] Determining the correct storage size for a workload
  - [skills] Determining the lowest cost method of transferring data for a workload to AWS storage
  - [skills] Determining when storage auto scaling is required
  - [skills] Managing S3 object lifecycles
  - [skills] Selecting the appropriate backup and/or archival solution
  - [skills] Selecting the appropriate service for data migration to storage services
  - [skills] Selecting the appropriate storage tier
  - [skills] Selecting the correct data lifecycle for storage
  - [skills] Selecting the most cost-effective storage service for a workload

### 4.2 コスト最適化されたコンピューティングを設計する
_Design cost-optimized compute solutions._

- 教材: `les-f-cost-basics`(draft), `les-d4-purchasing-options`(draft), `les-d4-compute-cost`(draft), `les-d4-cost-management-tools`(draft)
- 問題: 19問 (advanced:7, beginner:5, intermediate:7)
- 関連サービス: svc-api-gateway, svc-athena, svc-batch, svc-budgets, svc-cloudwatch, svc-cost-explorer, svc-cost-usage-report, svc-ebs, svc-ec2, svc-ec2-auto-scaling, svc-ecs, svc-elb, svc-eventbridge, svc-fargate, svc-lambda, svc-organizations, svc-pricing-calculator, svc-s3, svc-savings-plans-ri, svc-sns, svc-systems-manager, svc-trusted-advisor
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] AWS cost management service features (for example, cost allocation tags, multi-account billing)
  - [knowledge] AWS cost management tools with appropriate use cases (for example, Cost Explorer, AWS Budgets, AWS Cost and Usage Report)
  - [knowledge] AWS global infrastructure (for example, Availability Zones, AWS Regions)
  - [knowledge] AWS purchasing options (for example, Spot Instances, Reserved Instances, Savings Plans)
  - [knowledge] Distributed compute strategies (for example, edge processing)
  - [knowledge] Hybrid compute options (for example, AWS Outposts, AWS Snowball Edge)
  - [knowledge] Instance types, families, and sizes (for example, memory optimized, compute optimized, virtualization)
  - [knowledge] Optimization of compute utilization (for example, containers, serverless computing, microservices)
  - [knowledge] Scaling strategies (for example, auto scaling, hibernation)
  - [skills] Determining an appropriate load balancing strategy (for example, Application Load Balancer [Layer 7] compared with Network Load Balancer [Layer 4] compared with Gateway Load Balancer)
  - [skills] Determining appropriate scaling methods and strategies for elastic workloads (for example, horizontal compared with vertical, EC2 hibernation)
  - [skills] Determining cost-effective AWS compute services with appropriate use cases (for example, Lambda, Amazon EC2, Fargate)
  - [skills] Determining the required availability for different classes of workloads (for example, production workloads, non-production workloads)
  - [skills] Selecting the appropriate instance family for a workload
  - [skills] Selecting the appropriate instance size for a workload

### 4.3 コスト最適化されたデータベースを設計する
_Design cost-optimized database solutions._

- 教材: `les-f-cost-basics`(draft), `les-d4-database-cost`(draft), `les-d4-db-backup-retention`(draft)
- 問題: 13問 (advanced:2, beginner:5, intermediate:6)
- 関連サービス: svc-athena, svc-aurora, svc-backup, svc-budgets, svc-cost-explorer, svc-dms, svc-dynamodb, svc-elasticache, svc-pricing-calculator, svc-rds, svc-redshift, svc-savings-plans-ri, svc-timestream
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] AWS cost management service features (for example, cost allocation tags, multi-account billing)
  - [knowledge] AWS cost management tools with appropriate use cases (for example, Cost Explorer, AWS Budgets, AWS Cost and Usage Report)
  - [knowledge] Caching strategies
  - [knowledge] Data retention policies
  - [knowledge] Database capacity planning (for example, capacity units)
  - [knowledge] Database connections and proxies
  - [knowledge] Database engines with appropriate use cases (for example, heterogeneous migrations, homogeneous migrations)
  - [knowledge] Database replication (for example, read replicas)
  - [knowledge] Database types and services (for example, relational compared with non- relational, Aurora, DynamoDB)
  - [skills] Designing appropriate backup and retention policies (for example, snapshot frequency)
  - [skills] Determining an appropriate database engine (for example, MySQL compared with PostgreSQL)
  - [skills] Determining cost-effective AWS database services with appropriate use cases (for example, DynamoDB compared with Amazon RDS, serverless)
  - [skills] Determining cost-effective AWS database types (for example, time series format, columnar format)
  - [skills] Migrating database schemas and data to different locations and/or different database engines

### 4.4 コスト最適化されたネットワークを設計する
_Design cost-optimized network architectures._

- 教材: `les-f-cost-basics`(draft), `les-d4-nat-cost`(draft), `les-d4-data-transfer-costs`(draft), `les-d4-connectivity-cdn-cost`(draft)
- 問題: 15問 (advanced:6, beginner:4, intermediate:5)
- 関連サービス: svc-budgets, svc-cloudfront, svc-cost-explorer, svc-direct-connect, svc-ec2, svc-elb, svc-global-accelerator, svc-nat-gateway, svc-pricing-calculator, svc-privatelink, svc-route53, svc-s3, svc-savings-plans-ri, svc-site-to-site-vpn, svc-transit-gateway, svc-vpc, svc-vpc-endpoints, svc-vpc-peering
- 公式ガイドの Knowledge / Skills 項目:
  - [knowledge] AWS cost management service features (for example, cost allocation tags, multi-account billing)
  - [knowledge] AWS cost management tools with appropriate use cases (for example, Cost Explorer, AWS Budgets, AWS Cost and Usage Report)
  - [knowledge] Load balancing concepts (for example, Application Load Balancer)
  - [knowledge] NAT gateways (for example, NAT instance costs compared with NAT gateway costs)
  - [knowledge] Network connectivity (for example, private lines, dedicated lines, VPNs)
  - [knowledge] Network routing, topology, and peering (for example, AWS Transit Gateway, VPC peering)
  - [knowledge] Network services with appropriate use cases (for example, DNS)
  - [skills] Configuring appropriate NAT gateway types for a network (for example, a single shared NAT gateway compared with NAT gateways for each Availability Zone)
  - [skills] Configuring appropriate network connections (for example, Direct Connect compared with VPN compared with internet)
  - [skills] Configuring appropriate network routes to minimize network transfer costs (for example, Region to Region, Availability Zone to Availability Zone, private to public, Global Accelerator, VPC endpoints)
  - [skills] Determining strategic needs for content delivery networks (CDNs) and edge caching
  - [skills] Reviewing existing workloads for network optimizations
  - [skills] Selecting an appropriate throttling strategy
  - [skills] Selecting the appropriate bandwidth allocation for a network device (for example, a single VPN compared with multiple VPNs, Direct Connect speed)
