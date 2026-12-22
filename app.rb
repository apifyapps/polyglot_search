require "bundler/setup"
require "json"
require "sinatra/base"
require "haml"

class Transit < Sinatra::Base
  set :root, __dir__

  configure do
    enable :sessions
  end

  MOCK_APIFY_PATH = "/mock-apify".freeze
  MOCK_APIFY_DIR = File.join(__dir__, "mock_apify", "api").freeze

  # Where the browser loads the code examples from. The original APIfy server
  # (apify.heroku.com) is gone, so APIFY_MOCK=1 serves the sample data in
  # mock_apify/ from this app instead, and APIFY_URL can point at any other APIfy server.
  set :mock_apify, ENV["APIFY_MOCK"] == "1" || ENV["APP_ENV"] == "test"
  set :apify_url, (settings.mock_apify ? MOCK_APIFY_PATH : ENV.fetch("APIFY_URL", "http://apify.heroku.com"))

  get "/" do
    haml :index
  end

  # Mock of APIfy's JSONP API (only with APIFY_MOCK=1): the rows go back as a JSON
  # string, as APIfy sent them.
  get "#{MOCK_APIFY_PATH}/api/:name.json" do
    halt 404 unless settings.mock_apify

    name = params["name"]
    halt 404 unless name.match?(/\Apolyglot_[a-z]+\z/)

    file = File.join(MOCK_APIFY_DIR, "#{name}.json")
    halt 404 unless File.file?(file)

    rows = File.read(file)
    callback = params["callback"]
    if callback.nil? || callback.empty?
      content_type :json
      rows
    else
      halt 400, "invalid callback" unless callback.match?(/\A[\w.$]+\z/)
      content_type "application/javascript"
      "#{callback}(#{JSON.generate(rows)});"
    end
  end
end
