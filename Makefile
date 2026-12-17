.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1237 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1237 demo
grafico:
	./bin/ara1237 grafico > assets/grafico.svg
serve:
	./bin/ara1237 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1237 grafico > /tmp/ara1237-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1237-grafico-check.svg
	./bin/ara1237 demo > /dev/null
	./bin/ara1237 analyze exemplo/assets.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
