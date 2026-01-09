import { ImageResponse } from "next/og";
import { TopicData } from "@/types/topic";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Topic Flashcard";

interface TopicResponse {
  content: TopicData;
}

export default async function OpenGraphImage({
  params,
}: {
  params: { id: string };
}) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return new ImageResponse(<div>Not Found</div>, { ...size });
  }

  try {
    // Fetch topic data using fetch API for Edge Runtime compatibility
    const response = await fetch(
      `${supabaseUrl}/rest/v1/topics?id=eq.${params.id}&select=content`,
      {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
      }
    );

    if (!response.ok) {
      return new ImageResponse(<div>Not Found</div>, { ...size });
    }

    const data: TopicResponse[] = await response.json();
    const topic = data[0]?.content;

    if (!topic) {
      return new ImageResponse(<div>Not Found</div>, { ...size });
    }

    // Get vocabulary badges (max 3)
    const vocabBadges = topic.vocabList.slice(0, 3);
    const hasMore = topic.vocabList.length > 3;

    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            backgroundColor: "#f8fafc",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "1100px",
              height: "550px",
              backgroundColor: "white",
              borderRadius: "20px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              overflow: "hidden",
            }}
          >
            {/* Left side - Hero Image */}
            <div
              style={{
                width: "50%",
                height: "100%",
                position: "relative",
              }}
            >
              {topic.heroImage ? (
                <img
                  src={topic.heroImage}
                  alt={topic.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  }}
                />
              )}
            </div>

            {/* Right side - Content */}
            <div
              style={{
                width: "50%",
                padding: "50px 40px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {/* Title Section */}
              <div>
                <div
                  style={{
                    fontSize: "24px",
                    color: "#64748b",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    letterSpacing: "0.05em",
                  }}
                >
                  Daily Reading
                </div>
                <div
                  style={{
                    fontSize: "60px",
                    color: "#0f172a",
                    fontWeight: 800,
                    marginTop: "10px",
                    lineHeight: 1.1,
                  }}
                >
                  {topic.title}
                </div>
              </div>

              {/* Quote */}
              {topic.heroQuote && (
                <div
                  style={{
                    fontSize: "20px",
                    color: "#475569",
                    fontStyle: "italic",
                    lineHeight: 1.4,
                  }}
                >
                  &ldquo;{topic.heroQuote}&rdquo;
                </div>
              )}

              {/* Vocabulary Badges */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  alignItems: "center",
                }}
              >
                {vocabBadges.map((vocab, index) => (
                  <div
                    key={index}
                    style={{
                      padding: "10px 20px",
                      backgroundColor: "#eff6ff",
                      color: "#2563eb",
                      borderRadius: "100px",
                      fontSize: "24px",
                      fontWeight: 600,
                    }}
                  >
                    {vocab.word}
                  </div>
                ))}
                {hasMore && (
                  <div
                    style={{
                      padding: "10px 20px",
                      backgroundColor: "#f1f5f9",
                      color: "#64748b",
                      borderRadius: "100px",
                      fontSize: "20px",
                      fontWeight: 500,
                    }}
                  >
                    +{topic.vocabList.length - 3} more
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ),
      {
        ...size,
        fonts: [
          {
            name: "system-ui",
            data: await getSystemFont(),
            style: "normal",
            weight: 400,
          },
        ],
      }
    );
  } catch (error) {
    return new ImageResponse(<div>Not Found</div>, { ...size });
  }
}

async function getSystemFont(): Promise<ArrayBuffer> {
  // Use system fonts - in production you might want to embed specific fonts
  // For Edge Runtime, we'll use a basic approach
  const fontUrl =
    "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2";
  const response = await fetch(fontUrl);
  return await response.arrayBuffer();
}
