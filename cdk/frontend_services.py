import os

from aws_cdk import (
    aws_ecs as ecs,
    aws_ec2 as ec2,
    aws_ecr_assets as ecr_assets,
    aws_elasticloadbalancingv2 as elbv2,
    aws_route53 as route53,
    aws_route53_targets as targets,
    aws_iam as iam,
    aws_logs as logs,
    Duration,
)
from constructs import Construct

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..")

class FrontendServicesConstruct(Construct):
    def __init__(
        self,
        scope: Construct,
        id: str,
        project_name: str,
        networking,
        alb_listener,
        hosted_zone,
        domain_name,
        task_role: iam.IRole,
        cluster: ecs.Cluster,
        backend_api_path="/api/v1/*"
    ):
        super().__init__(scope, id)

        compliant_project_name = project_name.lower().replace("_", "-")
        frontend_service_name = f"{compliant_project_name}-nextjs-frontend"

        # -----------------------------------------------------
        # Next.js Docker Image Asset
        # -----------------------------------------------------
        self.frontend_asset = ecr_assets.DockerImageAsset(
            self,
            "NextJsAsset",
            directory=FRONTEND_DIR,
            file="Dockerfile",
            target="production",
            exclude=[
                "cdk",
                ".git",
                "__pycache__",
                "*.pyc",
                ".venv",
                ".cdk.staging",
            ],
        )

        # -----------------------------------------------------
        # Task Definition
        # -----------------------------------------------------
        frontend_task_def = ecs.FargateTaskDefinition(
            self,
            "NextJsTaskDef",
            cpu=512,
            memory_limit_mib=1024,
            task_role=task_role,
            execution_role=task_role,
        )

        frontend_task_def.add_container(
            "NextJsContainer",
            image = ecs.ContainerImage.from_docker_image_asset(self.frontend_asset),
            logging=ecs.LogDrivers.aws_logs(
                stream_prefix="nextjs",
                log_group=logs.LogGroup(
                    self, "NextJsLogGroup",
                    retention=logs.RetentionDays.ONE_WEEK
                ),
            ),
            port_mappings=[ecs.PortMapping(container_port=3000)],
            environment={
                "NEXT_PUBLIC_API_URL": backend_api_path,
                "NEXT_PUBLIC_HOST_NAME": "learnep.com",
                "PORT": "3000",
                "NODE_ENV": "production",
            },
            readonly_root_filesystem=True,
        )

        # -----------------------------------------------------
        # Fargate Service
        # -----------------------------------------------------
        frontend_service = ecs.FargateService(
            self,
            "NextJsService",
            service_name=frontend_service_name,
            cluster=cluster,
            task_definition=frontend_task_def,
            desired_count=2,
            min_healthy_percent=100,
            security_groups=[networking.app_security_group],
            vpc_subnets=ec2.SubnetSelection(
                subnet_type=ec2.SubnetType.PRIVATE_ISOLATED
            ),
            assign_public_ip=False,
        )

        # -----------------------------------------------------
        # Auto Scaling
        # -----------------------------------------------------
        scalable_target = frontend_service.auto_scale_task_count(
            min_capacity=2,
            max_capacity=10,
        )
        scalable_target.scale_on_cpu_utilization(
            "NextJsCpuScaling",
            target_utilization_percent=60,
            scale_in_cooldown=Duration.seconds(60),
            scale_out_cooldown=Duration.seconds(60),
        )

        # -----------------------------------------------------
        # Target Group & ALB Routing
        # -----------------------------------------------------
        fe_target_group = elbv2.ApplicationTargetGroup(
            self,
            "FeTargetGroup",
            targets=[frontend_service],
            vpc=networking.vpc,
            protocol=elbv2.ApplicationProtocol.HTTP,
            port=3000,
            health_check=elbv2.HealthCheck(
                path="/",
                healthy_http_codes="200",
                interval=Duration.seconds(30),
                timeout=Duration.seconds(5),
                healthy_threshold_count=2,
                unhealthy_threshold_count=2,
            ),
        )

        alb_listener.modify_default_action(
            elbv2.ListenerAction.forward([fe_target_group])
        )

        # -----------------------------------------------------
        # Route53 Records (app.domain.com + www.app.domain.com)
        # -----------------------------------------------------
        route53.ARecord(
            self,
            "NextJsAliasRecord",
            zone=hosted_zone,
            record_name=domain_name,
            target=route53.RecordTarget.from_alias(
                targets.LoadBalancerTarget(alb_listener.load_balancer)
            ),
        )

        route53.CnameRecord(
            self,
            "WwwCnameRecord",
            zone=hosted_zone,
            record_name=f"www.{domain_name}",
            domain_name=domain_name,
        )

        # -----------------------------------------------------
        # VPC Endpoint Permissions
        # -----------------------------------------------------
        task_role.add_managed_policy(
            iam.ManagedPolicy.from_aws_managed_policy_name("AmazonEC2ContainerRegistryReadOnly")
        )
        task_role.add_managed_policy(
            iam.ManagedPolicy.from_aws_managed_policy_name("CloudWatchLogsFullAccess")
        )
        task_role.add_managed_policy(
            iam.ManagedPolicy.from_aws_managed_policy_name("AmazonS3ReadOnlyAccess")
        )

        self.frontend_service = frontend_service
        self.fe_target_group = fe_target_group
