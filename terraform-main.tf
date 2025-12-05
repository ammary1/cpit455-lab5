# Terraform skeleton – high-level only, for assignment documentation.

terraform {
  required_version = ">= 1.0.0"
}

provider "aws" {
  region = var.primary_region
}

variable "primary_region" {
  default = "me-central-1" # e.g., Middle East (Riyadh)
}

variable "secondary_region" {
  default = "me-south-1" # e.g., Jeddah (hypothetical)
}

# Note: This is intentionally simplified for teaching.

resource "aws_vpc" "sadad_primary" {
  cidr_block = "10.10.0.0/16"
  tags = {
    Name = "sadad-primary-vpc"
  }
}

resource "aws_vpc" "sadad_secondary" {
  provider   = aws
  cidr_block = "10.20.0.0/16"
  tags = {
    Name = "sadad-secondary-vpc"
  }
}

# In a real setup you would add:
# - Subnets, routing tables
# - EKS (Kubernetes) clusters in both regions
# - RDS / Aurora / other managed databases
# - Global load balancer / Route 53 configuration

output "note" {
  value = "This Terraform file is a conceptual skeleton to demonstrate IaC for a multi-region SADAD-like deployment."
}
