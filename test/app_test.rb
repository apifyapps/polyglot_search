ENV["APP_ENV"] = "test"

require "minitest/autorun"
require "rack/test"
require "json"
require_relative "../app"

class AppTest < Minitest::Test
  include Rack::Test::Methods

  def app
    Rack::Lint.new(PolyglotSearch)
  end

  def test_index_renders_the_search_page
    get "/"

    assert_equal 200, last_response.status
    assert_includes last_response.content_type, "text/html"
    body = last_response.body
    assert_includes body, 'id="property"'
    assert_includes body, 'list="properties"'
    assert_includes body, '<datalist id="properties">'
    assert_includes body, "/javascripts/app.js"
    assert_includes body, "/stylesheets/styles.css"
    assert_includes body, "/stylesheets/zenburn.css"
    assert_includes body, 'data-apify-url="/mock-apify"'
  end

  def test_index_lists_every_language
    get "/"

    PolyglotSearch::LANGUAGES.each do |language|
      assert_includes last_response.body, %(data-lang="#{language[:id]}")
      assert_includes last_response.body, %(class="row kode kode-#{language[:id]}")
      assert_includes last_response.body, %(class="language-#{language[:highlight]}")
    end
  end

  def test_mock_apify_answers_jsonp_with_a_json_string
    get "/mock-apify/api/polyglot_cstyle.json", callback: "jQuery123_456"

    assert_equal 200, last_response.status
    assert_includes last_response.content_type, "javascript"
    match = /\AjQuery123_456\((.*)\);\z/m.match(last_response.body)
    assert match, "expected a JSONP call"
    rows = JSON.parse(JSON.parse(match[1]))
    assert_equal "hello world", rows.first["property"]
    assert_equal %w[c go fortran], rows.first.keys - ["property"]
  end

  def test_mock_apify_covers_every_language
    ids = Dir[File.join(PolyglotSearch::MOCK_APIFY_DIR, "*.json")].flat_map do |file|
      JSON.parse(File.read(file)).flat_map { |row| row.keys - ["property"] }
    end
    assert_equal PolyglotSearch::LANGUAGES.map { |l| l[:id] }.sort, ids.uniq.sort
  end

  def test_mock_apify_rejects_unknown_sources_and_bad_callbacks
    get "/mock-apify/api/polyglot_nope.json"
    assert_equal 404, last_response.status

    get "/mock-apify/api/secrets.json"
    assert_equal 404, last_response.status

    get "/mock-apify/api/polyglot_ml.json", callback: "alert(1)//"
    assert_equal 400, last_response.status
  end
end
