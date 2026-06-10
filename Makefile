.PHONY: dev stop build check

# Arrancar servidor local (http://localhost:3000)
dev:
	npm run dev

# Parar servidor local (mata qualquer processo next dev)
stop:
	@pkill -f "next dev" && echo "Servidor parado" || echo "Nenhum servidor a correr"

# Build de produção (verificar antes de deploy)
build:
	npm run build

# Verificar tipos TypeScript sem compilar
check:
	npx tsc --noEmit
