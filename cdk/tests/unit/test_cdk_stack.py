import aws_cdk as cdk
import aws_cdk.assertions as assertions

from ...frontend_stack import FrontendStack

# Mock context values for synthesis
TEST_CONTEXT = {
    "project_name": "TestStack",
    "domain_name": "test.com",
    "certificate_arn": "arn:aws:acm:us-east-1:123456789012:certificate/12345678-1234-1234-1234-123456789012"
}

# This test confirms that the stack attempts to look up the correct SSM parameters
# that the 'InfraStack' is responsible for creating.
def test_stack_ssm_lookups():
    app = cdk.App(context=TEST_CONTEXT)

    # Create the FrontendStack
    stack = FrontendStack(
        app,
        "FrontendStack",
        project_name="TestStack",
        domain_name="test.com"
    )

    # Synthesize the template
    template = assertions.Template.from_stack(stack)

    # Assert that the stack includes SSM Parameter lookups
    template.has_parameter(
        "SsmParameterValue:DevopsStack:infra:vpc-id:C96584B6-F00A-464E-ADF7-20A68685501B:Default",
        {
            "Type": "AWS::SSM::Parameter::Value<String>",
            "Default": "/TestStack/infra/vpc-id"
        }
    )
    template.has_parameter(
        "SsmParameterValue:DevopsStack:infra:hosted-zone-id:C96584B6-F00A-464E-ADF7-20A68685501B:Default",
        {
            "Type": "AWS::SSM::Parameter::Value<String>",
            "Default": "/TestStack/infra/hosted-zone-id"
        }
    )

# This test checks the construct itself by passing mock objects
def test_frontend_construct_resources():
    app = cdk.App(context=TEST_CONTEXT)
    stack = cdk.Stack(app, "MockStack")

    # --- Create Mock Dependencies ---
    mock_vpc = cdk.aws_ec2.Vpc(stack, "MockVPC")
    mock_app_sg = cdk.aws_ec2.SecurityGroup(stack, "MockAppSG", vpc=mock_vpc)
    mock_alb_sg = cdk.aws_ec2.SecurityGroup(stack, "MockAlbSG", vpc=mock_vpc)

    mock_hosted_zone = cdk.aws_ec2.route53.HostedZone(stack, "MockZone", zone_name="test.com")

    mock_alb = cdk.aws_ec2.elbv2.ApplicationLoadBalancer(stack, "MockALB", vpc=mock_vpc)
    mock_listener = mock_alb.add_listener(
        "MockListener",
        port=443,
        default_action=cdk.aws_ec2.elbv2.ListenerAction.fixed_response(200)
    )

    mock_role = cdk.aws_ec2.iam.Role(
        stack,
        "MockRole",
        assumed_by=cdk.aws_ec2.iam.ServicePrincipal(
            "ecs-tasks.amazonaws.com"
        )
    )
    mock_cluster = cdk.aws_ec2.Cluster(stack, "MockCluster", vpc=mock_vpc)

    # Create fake classes to pass to the construct
    class MockNetworking:
        vpc = mock_vpc
        app_security_group = mock_app_sg
        alb_security_group = mock_alb_sg

    # --- Instantiate the Construct ---
    from ...frontend_services import FrontendServicesConstruct

    FrontendServicesConstruct(
        stack, "FrontendTestConstruct",
        project_name="TestStack",
        networking=MockNetworking(),
        alb_listener=mock_listener,
        hosted_zone=mock_hosted_zone,
        domain_name="app.test.com",
        task_role=mock_role,
        cluster=mock_cluster
    )

    template = assertions.Template.from_stack(stack)

    # --- Assertions ---
    # 1. Verify the Fargate service is created
    template.resource_count_is("AWS::ECS::Service", 1)

    # 2. Verify the Target Group is created for port 3000
    template.has_resource_properties("AWS::ElasticLoadBalancingV2::TargetGroup", {
        "Port": 3000,
        "Protocol": "HTTP",
    })

    # 3. Verify the ARecord is created for 'app.test.com'
    template.has_resource_properties("AWS::Route53::RecordSet", {
        "Name": "app.test.com.",
        "Type": "A",
    })

    # 4. Verify the CNAME record is created for 'www.app.test.com'
    template.has_resource_properties("AWS::Route53::RecordSet", {
        "Name": "www.app.test.com.",
        "Type": "CNAME",
        "ResourceRecords": ["app.test.com"]
    })

    # 5. Verify the Next.js Task Definition has the correct port and CPU/Memory
    template.has_resource_properties("AWS::ECS::TaskDefinition", {
        "Cpu": "512",
        "Memory": "1024",
        "ContainerDefinitions": assertions.Match.array_with([
            assertions.Match.object_like({
                "Name": "NextJsContainer",
                "PortMappings": [{"ContainerPort": 3000}]
            })
        ])
    })
