import os
import aws_cdk as cdk

# Import the new FrontendStack
from frontend_stack import FrontendStack

app = cdk.App()

# Get project name from context
project_name = app.node.try_get_context("project_name") or "DevopsStack"
domain_name = app.node.try_get_context("domain_name") or "learnep.com"

FrontendStack(
    app,
    "FrontendStack",
    project_name=project_name,
    domain_name=domain_name,
    env=cdk.Environment(
        account=os.getenv('CDK_DEFAULT_ACCOUNT'),
        region=os.getenv('CDK_DEFAULT_REGION')
    )
)

app.synth()
