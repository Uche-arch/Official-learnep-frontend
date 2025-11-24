from aws_cdk import (
    Stack,
    CfnOutput,
    Fn,
    aws_ec2 as ec2,
    aws_ecs as ecs,
    aws_elasticloadbalancingv2 as elbv2,
    aws_iam as iam,
    aws_route53 as route53,
)
from constructs import Construct

# Import the construct that is now local to this CDK app
from frontend_services import FrontendServicesConstruct

# Helper function to generate the expected Export Name
def get_infra_export_name(project_name: str, resource_name: str) -> str:
    """Generates the expected CloudFormation Export Name from the InfraStack."""
    return f"{project_name}-{resource_name}"


# Helper class to bundle imported resources for the construct
class ImportedNetworking:
    def __init__(self, vpc, fe_sg, alb_sg):
        self.vpc = vpc
        self.fe_security_group = fe_sg
        self.alb_security_group = alb_sg


class FrontendStack(Stack):
    def __init__(
        self,
        scope: Construct,
        construct_id: str,
        project_name: str,
        domain_name: str,
        **kwargs
    ) -> None:
        super().__init__(
            scope,
            construct_id,
            description="Deploys the Next.js frontend application using ECS Fargate, integrates it with the shared VPC, ALB, Route 53 hosted zone.",
            **kwargs
        )

        # ----------------------------------------------------------------------
        # Import foundational InfraStack resources
        # ----------------------------------------------------------------------
        vpc_id = Fn.import_value(get_infra_export_name(project_name, "VpcId"))
        fe_sg_id = Fn.import_value(get_infra_export_name(project_name, "FeSgId"))
        alb_sg_id = Fn.import_value(get_infra_export_name(project_name, "AlbSgId"))

        hosted_zone_id = Fn.import_value(get_infra_export_name(project_name, "HostedZoneId"))

        vpc = ec2.Vpc.from_lookup(self, "Vpc", vpc_id=vpc_id)

        # Security Groups are imported via ID and handle Tokens correctly
        fe_sg = ec2.SecurityGroup.from_security_group_id(self, "FeSG", fe_sg_id)
        alb_sg = ec2.SecurityGroup.from_security_group_id(self, "AlbSG", alb_sg_id)

        networking = ImportedNetworking(vpc, fe_sg, alb_sg)

        hosted_zone = route53.HostedZone.from_hosted_zone_attributes(
            self,
            "HostedZone",
            hosted_zone_id=hosted_zone_id,
            zone_name=domain_name,
        )

        # ----------------------------------------------------------------------
        # Import shared backend resources (HTTPS Listener, ECS Cluster, Role)
        # ----------------------------------------------------------------------
        listener_arn = Fn.import_value(get_infra_export_name(project_name, "HttpsListenerArn"))
        task_role_arn = Fn.import_value(get_infra_export_name(project_name, "TaskRoleArn"))
        cluster_name = Fn.import_value(get_infra_export_name(project_name, "ClusterName"))

        https_listener = elbv2.ApplicationListener.from_application_listener_attributes(
            self,
            "AlbListener",
            listener_arn=listener_arn,
            security_group=alb_sg,
        )

        task_role = iam.Role.from_role_arn(
            self,
            "TaskRole",
            task_role_arn,
            mutable=False
        )

        cluster = ecs.Cluster.from_cluster_attributes(
            self,
            "Cluster",
            cluster_name=cluster_name,
            vpc=vpc,
            security_groups=[fe_sg],
        )

        # ----------------------------------------------------------------------
        # Create the Next.js Frontend Fargate Service (private isolated)
        # ----------------------------------------------------------------------
        app_hostname = f"app.{domain_name}"

        FrontendServicesConstruct(
            self,
            "FrontendServicesConstruct",
            project_name=project_name,
            networking=networking,
            alb_listener=https_listener,
            hosted_zone=hosted_zone,
            domain_name=app_hostname,
            task_role=task_role,
            cluster=cluster,
            backend_api_path="/api/v1/*",
        )

        # ----------------------------------------------------------------------
        # CloudFormation Outputs
        # ----------------------------------------------------------------------
        CfnOutput(
            self,
            "FrontendServiceUrl",
            value=f"https://{app_hostname}",
            description="The public URL for the Next.js frontend application.",
        )
