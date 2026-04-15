.PHONY: help dev build setup build-image deploy-cloud-run release logs

# .env.production.local が存在すれば読み込む
-include .env.production.local
export

GCP_PROJECT_ID  ?= otopost-83f4d
GCP_REGION      ?= asia-northeast1
REPO_NAME       ?= otopos
SERVICE_NAME    ?= otopos
IMAGE_NAME      ?= $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/$(REPO_NAME)/app

# ============================================================
help:
	@echo "Usage: make <target>"
	@echo ""
	@echo "Development:"
	@echo "  dev              - ローカル開発サーバーを起動"
	@echo "  build            - ローカルでビルド確認"
	@echo ""
	@echo "Deployment:"
	@echo "  build-image      - Cloud Build でイメージをビルド・push"
	@echo "  deploy-cloud-run - Cloud Run にデプロイ"
	@echo "  release          - build-image → deploy-cloud-run を一括実行"
	@echo ""
	@echo "Utilities:"
	@echo "  logs             - Cloud Run のログを表示"
	@echo "  setup            - 初回のみ: GCP インフラを構築"

# ============================================================
# Development
# ============================================================
dev:
	npm run dev

build:
	npm run build

# ============================================================
# Deployment
# ============================================================

# Cloud Build でイメージをビルドして Artifact Registry に push
build-image:
	@if [ ! -f .env.production.local ]; then \
		echo "Error: .env.production.local が見つかりません"; \
		echo "cp .env.production.example .env.production.local を実行して値を入力してください"; \
		exit 1; \
	fi
	gcloud builds submit \
		--config cloudbuild.yaml \
		--project $(GCP_PROJECT_ID) \
		--substitutions \
		_IMAGE_NAME="$(IMAGE_NAME)",\
		_NEXT_PUBLIC_FIREBASE_API_KEY="$(NEXT_PUBLIC_FIREBASE_API_KEY)",\
		_NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="$(NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN)",\
		_NEXT_PUBLIC_FIREBASE_PROJECT_ID="$(NEXT_PUBLIC_FIREBASE_PROJECT_ID)",\
		_NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="$(NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET)",\
		_NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="$(NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID)",\
		_NEXT_PUBLIC_FIREBASE_APP_ID="$(NEXT_PUBLIC_FIREBASE_APP_ID)",\
		_NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="$(NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID)"
	@echo "✓ イメージのビルド完了: $(IMAGE_NAME):latest"

# Cloud Run にデプロイ
# FIREBASE_ADMIN_PRIVATE_KEY は改行を含むため YAML ファイル経由で渡す
deploy-cloud-run:
	@if [ ! -f .env.production.local ]; then \
		echo "Error: .env.production.local が見つかりません"; \
		exit 1; \
	fi
	@echo "環境変数ファイルを生成中..."
	@printf 'FIREBASE_ADMIN_PROJECT_ID: "%s"\n' "$(FIREBASE_ADMIN_PROJECT_ID)" > .env.cloud-run.yaml
	@printf 'FIREBASE_ADMIN_CLIENT_EMAIL: "%s"\n' "$(FIREBASE_ADMIN_CLIENT_EMAIL)" >> .env.cloud-run.yaml
	@printf 'UPSTASH_REDIS_REST_URL: "%s"\n' "$(UPSTASH_REDIS_REST_URL)" >> .env.cloud-run.yaml
	@printf 'UPSTASH_REDIS_REST_TOKEN: "%s"\n' "$(UPSTASH_REDIS_REST_TOKEN)" >> .env.cloud-run.yaml
	@printf 'FIREBASE_ADMIN_PRIVATE_KEY: |\n' >> .env.cloud-run.yaml
	@grep "^FIREBASE_ADMIN_PRIVATE_KEY=" .env.production.local \
		| sed 's/^FIREBASE_ADMIN_PRIVATE_KEY="//;s/"$$//' \
		| sed 's/\\n/\n  /g' \
		| sed '1s/^/  /' >> .env.cloud-run.yaml
	@echo "Cloud Run にデプロイ中..."
	gcloud run deploy $(SERVICE_NAME) \
		--image $(IMAGE_NAME):latest \
		--platform managed \
		--region $(GCP_REGION) \
		--project $(GCP_PROJECT_ID) \
		--allow-unauthenticated \
		--port 3000 \
		--memory 512Mi \
		--cpu 1 \
		--timeout 60 \
		--max-instances 10 \
		--min-instances 0 \
		--env-vars-file .env.cloud-run.yaml
	@rm -f .env.cloud-run.yaml
	@echo "✓ Cloud Run デプロイ完了"

# ビルドからデプロイまで一括実行
release: build-image deploy-cloud-run
	@echo ""
	@echo "=================================="
	@echo "✓ リリース完了！"
	@echo "=================================="
	@echo ""
	@echo "ログを確認する場合:"
	@echo "  make logs"

# ============================================================
# Utilities
# ============================================================
logs:
	gcloud run services logs read $(SERVICE_NAME) \
		--region $(GCP_REGION) \
		--project $(GCP_PROJECT_ID) \
		--limit 100

# ============================================================
# 初回セットアップ（一度だけ実行）
# ============================================================
setup:
	@echo "必要な GCP API を有効化中..."
	gcloud services enable \
		run.googleapis.com \
		cloudbuild.googleapis.com \
		artifactregistry.googleapis.com \
		domains.googleapis.com \
		--project $(GCP_PROJECT_ID)
	@echo "Artifact Registry リポジトリを作成中..."
	gcloud artifacts repositories create $(REPO_NAME) \
		--repository-format=docker \
		--location=$(GCP_REGION) \
		--project $(GCP_PROJECT_ID) \
		--description="otopos docker images" \
		|| echo "（既に存在する場合はスキップ）"
	@echo "Cloud Build に Artifact Registry への書き込み権限を付与中..."
	@PROJECT_NUMBER=$$(gcloud projects describe $(GCP_PROJECT_ID) --format='value(projectNumber)'); \
	gcloud projects add-iam-policy-binding $(GCP_PROJECT_ID) \
		--member="serviceAccount:$$PROJECT_NUMBER@cloudbuild.gserviceaccount.com" \
		--role="roles/artifactregistry.writer"
	@echo ""
	@echo "✓ セットアップ完了"
	@echo ""
	@echo "次のステップ:"
	@echo "  1. cp .env.production.example .env.production.local を実行して値を入力"
	@echo "  2. make release でデプロイ"
